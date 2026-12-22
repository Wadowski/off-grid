// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { setPgUserContext } from "@offgrid/db";
import { withTransaction } from "@offgrid/event-bus";
import type { PoolClient } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startCalendarTestDatabase } from "../../../test/start-calendar-test-database.js";
import type { CalendarTestDatabase } from "../../../test/types.js";
import { createMealPlanCalendar } from "../calendars/create-meal-plan-calendar.js";
import { reconcileAllMealPlanEvents } from "./reconcile-all-meal-plan-events.js";
import { removeMealPlanItemEvents } from "./remove-meal-plan-item-events.js";
import { syncMealPlanItemEvent } from "./sync-meal-plan-item-event.js";

const itemInput = (
  userId: string,
  itemId: string,
  overrides: Partial<{
    sourceVersion: number;
    foodType: string;
    startTime: string;
    title: string;
  }> = {},
) => ({
  userId,
  sourceVersion: 1,
  itemId,
  date: "2026-03-01",
  foodType: "breakfast",
  startTime: "08:00",
  durationMinutes: 30,
  title: "Porridge",
  ...overrides,
});

describe("meal plan calendar events", { timeout: 60_000 }, () => {
  let db: CalendarTestDatabase;

  beforeAll(async () => {
    db = await startCalendarTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const inUserContext = <T>(userId: string, work: (client: PoolClient) => Promise<T>) =>
    withTransaction(db.pool, async (client) => {
      await setPgUserContext(client, userId);
      return work(client);
    });

  const mealEventsOf = (userId: string) =>
    inUserContext(userId, async (client) => {
      const { rows } = await client.query<{ title: string; version: number }>(
        "SELECT e.title, e.version FROM calendar.calendar_event e JOIN calendar.calendar c ON c.calendar_id = e.calendar_id WHERE c.managed_by_module = 'food' ORDER BY e.starts_at",
      );
      return rows;
    });

  const setUpMealCalendar = (userId: string) =>
    db.db.$transaction((tx) => createMealPlanCalendar(tx, userId));

  it("creates one event in the Meal plan calendar for a planned meal", async () => {
    const userId = randomUUID();
    const itemId = randomUUID();
    await setUpMealCalendar(userId);

    await db.db.$transaction((tx) => syncMealPlanItemEvent(tx, itemInput(userId, itemId)));

    expect(await mealEventsOf(userId)).toEqual([{ title: "Breakfast: Porridge", version: 1 }]);
  });

  it("does not create a second event when the same event is replayed", async () => {
    const userId = randomUUID();
    const itemId = randomUUID();
    await setUpMealCalendar(userId);

    await db.db.$transaction((tx) => syncMealPlanItemEvent(tx, itemInput(userId, itemId)));
    await db.db.$transaction((tx) => syncMealPlanItemEvent(tx, itemInput(userId, itemId)));

    expect(await mealEventsOf(userId)).toHaveLength(1);
  });

  it("ignores an older source version", async () => {
    const userId = randomUUID();
    const itemId = randomUUID();
    await setUpMealCalendar(userId);

    await db.db.$transaction((tx) =>
      syncMealPlanItemEvent(
        tx,
        itemInput(userId, itemId, { sourceVersion: 2, foodType: "dinner", startTime: "18:00" }),
      ),
    );
    await db.db.$transaction((tx) =>
      syncMealPlanItemEvent(
        tx,
        itemInput(userId, itemId, { sourceVersion: 1, foodType: "breakfast" }),
      ),
    );

    expect(await mealEventsOf(userId)).toEqual([{ title: "Dinner: Porridge", version: 1 }]);
  });

  it("removes the event when the planned meal is removed", async () => {
    const userId = randomUUID();
    const itemId = randomUUID();
    await setUpMealCalendar(userId);

    await db.db.$transaction((tx) => syncMealPlanItemEvent(tx, itemInput(userId, itemId)));
    await db.db.$transaction((tx) => removeMealPlanItemEvents(tx, { userId, itemId }));

    expect(await mealEventsOf(userId)).toEqual([]);
  });

  it("recreates a meal event the user deleted", async () => {
    const userId = randomUUID();
    const itemId = randomUUID();
    await setUpMealCalendar(userId);

    await db.db.$transaction((tx) => syncMealPlanItemEvent(tx, itemInput(userId, itemId)));
    const countCalendars = (label: string) =>
      inUserContext(userId, async (client) => {
        const r = await client.query("SELECT count(*)::int AS n FROM calendar.calendar");
        const all = await db.admin.query(
          "SELECT count(*)::int AS n FROM calendar.calendar WHERE user_id = $1",
          [userId],
        );
        console.error(
          "TESTDIAG",
          label,
          JSON.stringify({ visible: r.rows[0], admin: all.rows[0] }),
        );
      });
    await countCalendars("after-sync");
    await inUserContext(userId, (client) =>
      client.query("DELETE FROM calendar.calendar_event WHERE title = 'Breakfast: Porridge'"),
    );
    await countCalendars("after-delete");

    expect(await reconcileAllMealPlanEvents(db.db)).toBe(1);
    expect(await mealEventsOf(userId)).toEqual([{ title: "Breakfast: Porridge", version: 1 }]);
  });
});
