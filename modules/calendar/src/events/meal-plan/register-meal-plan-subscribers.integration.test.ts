// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import {
  mealPlanItemCreatedV1,
  mealPlanItemCreatedV2,
  mealPlanItemCreatedV3,
  mealPlanItemRemovedV1,
  mealPlanItemRemovedV2,
  mealPlanItemUpdatedV2,
} from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { MEAL_PLAN_SUBSCRIBER, RETIRED_MEAL_PLAN_SUBSCRIBERS } from "../../constants.js";
import { startCalendarTestDatabase } from "../../../test/start-calendar-test-database.js";
import type { CalendarTestDatabase } from "../../../test/types.js";
import { createMealPlanCalendar } from "../../application/calendars/create-meal-plan-calendar.js";
import { registerMealPlanSubscribers } from "./register-meal-plan-subscribers.js";

describe("meal plan subscriber", { timeout: 60_000 }, () => {
  let db: CalendarTestDatabase;
  let userId: string;
  let itemId: string;

  beforeAll(async () => {
    db = await startCalendarTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query("TRUNCATE outbox.event, outbox.subscriber_cursor, outbox.dead_letter");
    userId = randomUUID();
    itemId = randomUUID();
    await db.db.$transaction((tx) => createMealPlanCalendar(tx, userId));
  });

  const payload = (startTime = "18:00") => ({
    itemId,
    planId: randomUUID(),
    date: "2999-03-01",
    foodType: "dinner" as const,
    startTime,
    durationMinutes: 30,
    servings: 2,
    status: "planned" as const,
    notes: null,
    mealId: randomUUID(),
    mealVersionId: randomUUID(),
    versionNumber: 1,
    title: "Fish pie",
    version: 1,
  });

  const prepSteps = [
    { position: 0, label: "Thaw fish", leadTimeMinutes: 120, durationMinutes: null },
  ];

  const publishing = (
    event:
      | typeof mealPlanItemCreatedV2
      | typeof mealPlanItemUpdatedV2
      | typeof mealPlanItemCreatedV1
      | typeof mealPlanItemRemovedV1
      | typeof mealPlanItemCreatedV3
      | typeof mealPlanItemRemovedV2,
    sourceVersion: number,
    body: ReturnType<typeof payload> & {
      prepSteps?: typeof prepSteps;
      assigneeUserIds?: string[];
    },
  ) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, event, { userId, familyId: null, sourceVersion }, body),
    );

  const deliver = async () => {
    const bus = createEventBus({
      pool: db.pool,
      errorSink: createMemoryErrorSink(),
      retryDelayMs: () => 0,
    });
    registerMealPlanSubscribers({ eventBus: bus, db: db.db });
    await bus.deliverPending();
  };

  const eventsAndReminders = async () => {
    const events = await db.admin.query<{ title: string; version: number }>(
      "SELECT title, version FROM calendar.calendar_event ORDER BY starts_at",
    );
    const reminders = await db.admin.query("SELECT 1 FROM calendar.event_reminder");
    return { events: events.rows, reminders: reminders.rows.length };
  };

  it("creates and removes the events of a personal item published with assignees", async () => {
    const assigneeUserIds = [userId];
    await publishing(mealPlanItemCreatedV3, 1, { ...payload(), prepSteps, assigneeUserIds });
    await deliver();
    const created = await eventsAndReminders();

    await publishing(mealPlanItemRemovedV2, 1, { ...payload(), assigneeUserIds });
    await deliver();

    expect(created.events).toHaveLength(2);
    expect(await eventsAndReminders()).toEqual({ events: [], reminders: 0 });
  });

  it("creates events for the assignee of a family item", async () => {
    await withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        mealPlanItemCreatedV3,
        { userId: null, familyId: randomUUID(), sourceVersion: 1 },
        { ...payload(), prepSteps, assigneeUserIds: [userId] },
      ),
    );

    await deliver();

    expect((await eventsAndReminders()).events).toHaveLength(2);
  });

  it("applies a pending creation and removal in the order they happened", async () => {
    await publishing(mealPlanItemCreatedV2, 1, { ...payload(), prepSteps });
    await publishing(mealPlanItemRemovedV1, 1, payload());

    await deliver();

    expect(await eventsAndReminders()).toEqual({ events: [], reminders: 0 });
  });

  it("changes nothing when delivered events are read again from the start", async () => {
    await publishing(mealPlanItemCreatedV1, 1, payload());
    await publishing(mealPlanItemUpdatedV2, 2, { ...payload("19:00"), prepSteps });
    await deliver();
    const delivered = await eventsAndReminders();

    await db.admin.query("TRUNCATE outbox.subscriber_cursor");
    await deliver();

    expect(delivered.events).toHaveLength(2);
    expect(await eventsAndReminders()).toEqual(delivered);
  });

  it("leaves no event behind when a removed item is read again", async () => {
    await publishing(mealPlanItemCreatedV2, 1, { ...payload(), prepSteps });
    await deliver();
    await publishing(mealPlanItemRemovedV1, 1, payload());
    await deliver();

    await db.admin.query("TRUNCATE outbox.subscriber_cursor");
    await deliver();

    expect(await eventsAndReminders()).toEqual({ events: [], reminders: 0 });
  });

  it("moves the cursors of the retired subscribers so old events can be pruned", async () => {
    await publishing(mealPlanItemCreatedV2, 1, { ...payload(), prepSteps });

    await deliver();

    const { rows } = await db.admin.query(
      `SELECT subscriber,
              last_sequence = (SELECT max(sequence) FROM outbox.event) AS "isCaughtUp"
         FROM outbox.subscriber_cursor
        ORDER BY subscriber`,
    );
    expect(rows).toEqual(
      [MEAL_PLAN_SUBSCRIBER, ...RETIRED_MEAL_PLAN_SUBSCRIBERS.map(({ name }) => name)]
        .sort()
        .map((subscriber) => ({ subscriber, isCaughtUp: true })),
    );
  });
});
