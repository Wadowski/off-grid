// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  mealPlanItemCreatedV3,
  mealPlanItemRemovedV2,
  mealPlanItemUpdatedV3,
} from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startCalendarTestDatabase } from "../../../test/start-calendar-test-database.js";
import type { CalendarTestDatabase } from "../../../test/types.js";
import { registerMealPlanSubscribers } from "../../events/meal-plan/register-meal-plan-subscribers.js";
import { createMealPlanCalendar } from "../calendars/create-meal-plan-calendar.js";
import { reconcileMealPlanEvents } from "./reconcile-meal-plan-events.js";

describe("family meal plan events", { timeout: 60_000 }, () => {
  let db: CalendarTestDatabase;
  let familyId: string;
  let itemId: string;
  let anna: string;
  let ben: string;

  beforeAll(async () => {
    db = await startCalendarTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query("TRUNCATE outbox.event, outbox.subscriber_cursor, outbox.dead_letter");
    familyId = randomUUID();
    itemId = randomUUID();
    anna = randomUUID();
    ben = randomUUID();
    await db.db.$transaction((tx) => createMealPlanCalendar(tx, anna));
    await db.db.$transaction((tx) => createMealPlanCalendar(tx, ben));
  });

  const prepSteps = [
    { position: 0, label: "Thaw fish", leadTimeMinutes: 120, durationMinutes: null },
  ];

  const payload = (assigneeUserIds: string[], date = "2030-06-20", startTime = "18:00") => ({
    itemId,
    planId: randomUUID(),
    date,
    foodType: "dinner" as const,
    startTime,
    durationMinutes: 30,
    servings: 2,
    status: "planned" as const,
    notes: null,
    mealId: randomUUID(),
    mealVersionId: "7b0f7f0e-3a52-4f43-9d0c-4f6a2a1d9c11",
    versionNumber: 1,
    title: "Fish pie",
    version: 1,
    assigneeUserIds,
  });

  const publishItem = (
    event: typeof mealPlanItemCreatedV3 | typeof mealPlanItemUpdatedV3,
    sourceVersion: number,
    body: ReturnType<typeof payload>,
  ) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        event,
        { userId: null, familyId, sourceVersion },
        { ...body, prepSteps },
      ),
    );

  const publishRemoval = (sourceVersion: number, body: ReturnType<typeof payload>) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        mealPlanItemRemovedV2,
        { userId: null, familyId, sourceVersion },
        body,
      ),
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

  const eventsOf = async (userId: string) => {
    const { rows } = await db.admin.query<{ event_id: string; title: string; starts_at: Date }>(
      `SELECT event_id, title, starts_at FROM calendar.calendar_event
        WHERE user_id = $1 ORDER BY starts_at`,
      [userId],
    );
    return rows.map((row) => ({
      eventId: row.event_id,
      title: row.title,
      startsAt: row.starts_at.toISOString(),
    }));
  };

  const startsOf = async (userId: string) => (await eventsOf(userId)).map((row) => row.startsAt);

  const remindersOf = async (userId: string) =>
    (await db.admin.query("SELECT 1 FROM calendar.event_reminder WHERE user_id = $1", [userId]))
      .rowCount;

  const bothStarts = ["2030-06-20T16:00:00.000Z", "2030-06-20T18:00:00.000Z"];

  it("creates the meal and prep events for each assignee only", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([anna]));

    await deliver();

    expect(await startsOf(anna)).toEqual(bothStarts);
    expect(await startsOf(ben)).toEqual([]);
  });

  it("moves the events and reminders when the meal is given to another member", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([anna]));
    await publishItem(mealPlanItemUpdatedV3, 2, payload([ben]));

    await deliver();

    expect(await startsOf(anna)).toEqual([]);
    expect(await remindersOf(anna)).toBe(0);
    expect(await startsOf(ben)).toEqual(bothStarts);
    expect(await remindersOf(ben)).toBe(1);
  });

  it("removes only the events of the member who is unassigned", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([anna, ben]));
    await publishItem(mealPlanItemUpdatedV3, 2, payload([anna]));

    await deliver();

    expect(await startsOf(anna)).toEqual(bothStarts);
    expect(await startsOf(ben)).toEqual([]);
  });

  it("ignores an update older than the one already applied", async () => {
    await publishItem(mealPlanItemUpdatedV3, 2, payload([anna]));
    await publishItem(mealPlanItemUpdatedV3, 1, payload([ben]));

    await deliver();

    expect(await startsOf(anna)).toEqual(bothStarts);
    expect(await startsOf(ben)).toEqual([]);
  });

  it("creates nothing for an item whose removal arrived before its creation", async () => {
    await publishRemoval(1, payload([anna]));
    await publishItem(mealPlanItemCreatedV3, 1, payload([anna]));

    await deliver();

    expect(await startsOf(anna)).toEqual([]);
  });

  it("skips a removal older than the version already applied", async () => {
    await publishItem(mealPlanItemUpdatedV3, 2, payload([anna]));
    await publishRemoval(1, payload([anna]));

    await deliver();

    expect(await startsOf(anna)).toEqual(bothStarts);
  });

  it("removes the events of every assignee and does not recreate them on replay", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([anna, ben]));
    await publishRemoval(1, payload([anna, ben]));
    await deliver();

    await db.admin.query("TRUNCATE outbox.subscriber_cursor");
    await deliver();

    expect(await startsOf(anna)).toEqual([]);
    expect(await startsOf(ben)).toEqual([]);
  });

  it("creates no duplicates when the events are delivered again", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([anna, ben]));
    await publishItem(mealPlanItemUpdatedV3, 2, payload([anna]));
    await deliver();
    const delivered = await eventsOf(anna);

    await db.admin.query("TRUNCATE outbox.subscriber_cursor");
    await deliver();

    expect(await eventsOf(anna)).toEqual(delivered);
    expect(await startsOf(ben)).toEqual([]);
  });

  it("keeps a moved time for the member who moved the event only", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([anna, ben]));
    await deliver();
    await db.admin.query(
      `UPDATE calendar.source_link
          SET starts_at = '2030-06-20T20:00:00Z', ends_at = '2030-06-20T20:30:00Z',
              time_overridden = true
        WHERE user_id = $1 AND sub_key = 'meal'`,
      [anna],
    );

    await publishItem(mealPlanItemUpdatedV3, 2, payload([anna, ben], "2030-06-20", "19:00"));
    await deliver();

    expect(await startsOf(anna)).toContain("2030-06-20T20:00:00.000Z");
    expect(await startsOf(ben)).toContain("2030-06-20T19:00:00.000Z");
  });

  it("skips an assignee who has no Meal plan calendar", async () => {
    const withoutCalendar = randomUUID();
    await publishItem(mealPlanItemCreatedV3, 1, payload([withoutCalendar, anna]));

    await deliver();

    expect(await startsOf(withoutCalendar)).toEqual([]);
    expect(await startsOf(anna)).toEqual(bothStarts);
  });

  const leftAt = "2030-06-15T18:00:00.000Z";

  const publishLeave = async (userId: string, sourceVersion = 2) => {
    await withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberRemovedV1, { familyId, sourceVersion }, { userId }),
    );
    await db.admin.query("UPDATE outbox.event SET occurred_at = $1 WHERE type = $2", [
      leftAt,
      familyMemberRemovedV1.name,
    ]);
  };

  const publishJoin = (userId: string, sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        familyMemberAddedV1,
        { familyId, sourceVersion },
        { userId, role: "member" },
      ),
    );

  const earlierStarts = ["2030-06-10T16:00:00.000Z", "2030-06-10T18:00:00.000Z"];

  const planEarlierAndUpcomingMeals = async () => {
    const earlier = { id: randomUUID(), date: "2030-06-10" };
    const upcoming = { id: randomUUID(), date: "2030-06-20" };
    for (const meal of [earlier, upcoming]) {
      itemId = meal.id;
      await publishItem(mealPlanItemCreatedV3, 1, payload([anna, ben], meal.date));
    }
    await deliver();
    return { earlier, upcoming };
  };

  it("removes a departed member's upcoming events and reminders and keeps the earlier ones", async () => {
    await planEarlierAndUpcomingMeals();

    await publishLeave(ben);
    await deliver();

    expect(await startsOf(ben)).toEqual(earlierStarts);
    expect(await remindersOf(ben)).toBe(1);
    expect(await startsOf(anna)).toEqual([...earlierStarts, ...bothStarts]);
  });

  it("keeps an event that starts when the member leaves", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([ben], "2030-06-15", "18:00"));
    await publishLeave(ben);

    await deliver();

    expect(await startsOf(ben)).toEqual(["2030-06-15T16:00:00.000Z", leftAt]);
  });

  it("keeps the earlier prep step of an upcoming meal", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([ben], "2030-06-15", "19:00"));
    await publishLeave(ben);

    await deliver();

    expect(await startsOf(ben)).toEqual(["2030-06-15T17:00:00.000Z"]);
  });

  it("judges a moved event by its moved time", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([ben]));
    await deliver();
    await db.admin.query(
      `UPDATE calendar.source_link
          SET starts_at = '2030-06-01T12:00:00Z', ends_at = '2030-06-01T12:30:00Z',
              time_overridden = true
        WHERE user_id = $1 AND sub_key = 'meal'`,
      [ben],
    );
    await db.admin.query(
      `UPDATE calendar.calendar_event
          SET starts_at = '2030-06-01T12:00:00Z', ends_at = '2030-06-01T12:30:00Z'
        WHERE user_id = $1 AND title = 'Dinner: Fish pie'`,
      [ben],
    );

    await publishLeave(ben);
    await deliver();

    expect(await startsOf(ben)).toEqual(["2030-06-01T12:00:00.000Z"]);
  });

  it("leaves the events of another family untouched", async () => {
    await publishItem(mealPlanItemCreatedV3, 1, payload([ben]));
    await deliver();
    familyId = randomUUID();

    await publishLeave(ben);
    await deliver();

    expect(await startsOf(ben)).toEqual(bothStarts);
  });

  it("changes nothing for the departed member when the meals are later changed or removed", async () => {
    const { earlier, upcoming } = await planEarlierAndUpcomingMeals();
    await publishLeave(ben);
    await deliver();
    const kept = await eventsOf(ben);

    itemId = earlier.id;
    await publishItem(mealPlanItemUpdatedV3, 2, payload([anna, ben], earlier.date, "19:00"));
    await publishRemoval(2, payload([anna, ben], earlier.date));
    itemId = upcoming.id;
    await publishItem(mealPlanItemUpdatedV3, 2, payload([anna, ben], upcoming.date));
    await deliver();
    await db.db.$transaction((tx) => reconcileMealPlanEvents(tx, ben));

    expect(await eventsOf(ben)).toEqual(kept);
  });

  it("creates nothing for a departed member named by a new item", async () => {
    await publishLeave(ben);
    await publishItem(mealPlanItemCreatedV3, 1, payload([anna, ben]));

    await deliver();

    expect(await startsOf(ben)).toEqual([]);
    expect(await startsOf(anna)).toEqual(bothStarts);
  });

  it("reaches the same events when the membership projection already shows the departure", async () => {
    await db.admin.query(
      `INSERT INTO calendar.family_membership (family_id, user_id, source_version, is_member)
       VALUES ($1, $2, 2, false)`,
      [familyId, ben],
    );
    await publishItem(mealPlanItemCreatedV3, 1, payload([ben], "2030-06-10"));
    await publishLeave(ben);

    await deliver();

    expect(await startsOf(ben)).toEqual(earlierStarts);
  });

  it("rebuilds the same events from the retained outbox", async () => {
    await planEarlierAndUpcomingMeals();
    await publishLeave(ben);
    await deliver();
    const titlesAndStarts = async (userId: string) =>
      (await eventsOf(userId)).map(({ title, startsAt }) => ({ title, startsAt }));
    const delivered = [await titlesAndStarts(anna), await titlesAndStarts(ben)];

    await db.admin.query(
      `TRUNCATE calendar.event_reminder, calendar.calendar_event, calendar.source_link,
                calendar.source_audience, calendar.source_departure, outbox.subscriber_cursor CASCADE`,
    );
    await deliver();

    expect([await titlesAndStarts(anna), await titlesAndStarts(ben)]).toEqual(delivered);
  });

  it("gives a member who rejoins events only from the next change", async () => {
    const { earlier, upcoming } = await planEarlierAndUpcomingMeals();
    await publishLeave(ben);
    await publishJoin(ben, 3);
    await deliver();
    const afterRejoin = await startsOf(ben);

    itemId = upcoming.id;
    await publishItem(mealPlanItemUpdatedV3, 2, payload([anna, ben], upcoming.date));
    itemId = earlier.id;
    await publishItem(mealPlanItemUpdatedV3, 2, payload([anna, ben], earlier.date));
    await deliver();

    expect(afterRejoin).toEqual(earlierStarts);
    expect(await startsOf(ben)).toEqual([...earlierStarts, ...bothStarts]);
  });

  it("ignores a departure that is read again after the member rejoined", async () => {
    await publishLeave(ben, 2);
    await publishJoin(ben, 3);
    await publishItem(mealPlanItemCreatedV3, 1, payload([ben]));
    await deliver();

    await publishLeave(ben, 2);
    await deliver();

    expect(await startsOf(ben)).toEqual(bothStarts);
  });
});
