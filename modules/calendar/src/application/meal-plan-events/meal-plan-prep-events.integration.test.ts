// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startCalendarTestDatabase } from "../../../test/start-calendar-test-database.js";
import type { CalendarTestDatabase } from "../../../test/types.js";
import { runReminderTick } from "../../workers/reminder-dispatch/run-reminder-tick.js";
import type { MealPlanItemEventInput } from "../../types.js";
import { updateCalendarEvent } from "../calendar-events/update-calendar-event.js";
import { createMealPlanCalendar } from "../calendars/create-meal-plan-calendar.js";
import { reconcileAllMealPlanEvents } from "./reconcile-all-meal-plan-events.js";
import { removeMealPlanItemEvents } from "./remove-meal-plan-item-events.js";
import { syncMealPlanItemEvent } from "./sync-meal-plan-item-event.js";

const mealVersionId = randomUUID();
const beforeEverything = new Date("2030-02-01T00:00:00Z");
const thaw = { position: 0, label: "Thaw fish", leadTimeMinutes: 120, durationMinutes: null };
const soak = { position: 1, label: "Soak oats", leadTimeMinutes: 60, durationMinutes: 30 };

describe("meal plan prep events", { timeout: 60_000 }, () => {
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
    await db.admin.query("TRUNCATE outbox.event");
    userId = randomUUID();
    itemId = randomUUID();
    await db.db.$transaction((tx) => createMealPlanCalendar(tx, userId));
  });

  const input = (overrides: Partial<MealPlanItemEventInput> = {}): MealPlanItemEventInput => ({
    userId,
    sourceVersion: 1,
    itemId,
    date: "2030-03-01",
    foodType: "dinner",
    startTime: "18:00",
    durationMinutes: 30,
    title: "Fish pie",
    prep: { mealVersionId, steps: [thaw] },
    ...overrides,
  });

  const sync = (overrides: Partial<MealPlanItemEventInput> = {}, now = beforeEverything) =>
    db.db.$transaction((tx) => syncMealPlanItemEvent(tx, input(overrides), now));

  const events = async () => {
    const { rows } = await db.admin.query<{ title: string; starts_at: Date; ends_at: Date }>(
      "SELECT title, starts_at, ends_at FROM calendar.calendar_event ORDER BY starts_at, title",
    );
    return rows.map((row) => [row.title, row.starts_at.toISOString(), row.ends_at.toISOString()]);
  };

  const reminders = async () => {
    const { rows } = await db.admin.query<{
      remind_at: Date;
      offset_minutes: number;
      skipped_at: Date | null;
    }>("SELECT remind_at, offset_minutes, skipped_at FROM calendar.event_reminder");
    return rows.map((row) => [
      row.remind_at.toISOString(),
      row.offset_minutes,
      row.skipped_at !== null,
    ]);
  };

  const tick = (now: string) => runReminderTick(db.db, { now: new Date(now), batch: 50 });

  const prepEvent = [
    "Thaw fish for dinner: Fish pie",
    "2030-03-01T16:00:00.000Z",
    "2030-03-01T16:15:00.000Z",
  ];
  const mealEvent = ["Dinner: Fish pie", "2030-03-01T18:00:00.000Z", "2030-03-01T18:30:00.000Z"];

  it("creates a prep event with a reminder at its start", async () => {
    await sync();

    expect(await events()).toEqual([prepEvent, mealEvent]);
    expect(await reminders()).toEqual([["2030-03-01T16:00:00.000Z", 0, false]]);
  });

  it("publishes a due meal plan reminder as a meal plan fact", async () => {
    await sync();

    await tick("2030-03-01T16:00:00.000Z");

    const { rows } = await db.admin.query(
      "SELECT type FROM outbox.event WHERE type LIKE '%reminder-due%'",
    );
    expect(rows).toEqual([{ type: "calendar-meal-plan-reminder-due-v1" }]);
  });

  it("changes nothing when the same event is replayed", async () => {
    await sync();
    await sync();

    expect(await events()).toEqual([prepEvent, mealEvent]);
    expect(await reminders()).toHaveLength(1);
  });

  it("ignores an older source version", async () => {
    await sync({ sourceVersion: 2 });
    await sync({ sourceVersion: 1, prep: { mealVersionId, steps: [] } });

    expect(await events()).toEqual([prepEvent, mealEvent]);
  });

  it("moves the prep event and its reminder when the meal time changes", async () => {
    await sync();
    await sync({ sourceVersion: 2, startTime: "19:00" });

    expect((await events())[0]).toEqual([
      "Thaw fish for dinner: Fish pie",
      "2030-03-01T17:00:00.000Z",
      "2030-03-01T17:15:00.000Z",
    ]);
    expect(await events()).toHaveLength(2);
    expect(await reminders()).toEqual([["2030-03-01T17:00:00.000Z", 0, false]]);
  });

  it("drops the steps of the previous meal version", async () => {
    await sync();
    await sync({ sourceVersion: 2, prep: { mealVersionId: randomUUID(), steps: [soak] } });

    expect((await events()).map(([title]) => title)).toEqual([
      "Soak oats for dinner: Fish pie",
      "Dinner: Fish pie",
    ]);
    expect(await reminders()).toEqual([["2030-03-01T17:00:00.000Z", 0, false]]);
  });

  it("removes the prep events with the planned meal", async () => {
    await sync();
    await db.db.$transaction((tx) => removeMealPlanItemEvents(tx, { userId, itemId }));

    expect(await events()).toEqual([]);
    expect(await reminders()).toEqual([]);
  });

  it("marks an overdue step and notifies once", async () => {
    const now = new Date("2030-03-01T17:00:00Z");
    await sync({}, now);

    expect((await events())[0]?.[0]).toBe("Start now: Thaw fish for dinner: Fish pie");
    expect(await reminders()).toEqual([["2030-03-01T16:00:00.000Z", 0, false]]);
    expect(await tick("2030-03-01T17:00:30Z")).toBe(1);

    await sync({ sourceVersion: 2 }, new Date("2030-03-01T17:10:00Z"));

    expect(await tick("2030-03-01T17:10:30Z")).toBe(0);
  });

  it("does not mark a passed step overdue on an unchanged update", async () => {
    await sync();
    await sync({ sourceVersion: 2 }, new Date("2030-03-02T00:00:00Z"));

    expect((await events())[0]).toEqual(prepEvent);
  });

  it("notifies for a meal that has already started", async () => {
    await sync({}, new Date("2030-04-01T00:00:00Z"));

    expect((await events())[0]?.[0]).toBe("Start now: Thaw fish for dinner: Fish pie");
    expect(await tick("2030-04-01T00:00:30Z")).toBe(1);
    expect(await tick("2030-04-01T00:01:00Z")).toBe(0);
  });

  it("does not notify again when a deleted prep event comes back with the next update", async () => {
    await sync({}, new Date("2030-03-01T17:00:00Z"));
    expect(await tick("2030-03-01T17:00:30Z")).toBe(1);
    await db.admin.query("DELETE FROM calendar.event_reminder");
    await db.admin.query("DELETE FROM calendar.calendar_event WHERE title LIKE '%Thaw%'");

    await sync({ sourceVersion: 2 }, new Date("2030-03-01T17:10:00Z"));

    expect((await events())[0]?.[0]).toBe("Start now: Thaw fish for dinner: Fish pie");
    expect(await tick("2030-03-01T17:10:30Z")).toBe(0);
  });

  it("restores a deleted prep event and its reminder", async () => {
    await sync();
    await db.admin.query("DELETE FROM calendar.event_reminder");
    await db.admin.query("DELETE FROM calendar.calendar_event WHERE title LIKE '%Thaw%'");

    expect(await reconcileAllMealPlanEvents(db.db, beforeEverything)).toBe(1);
    expect(await events()).toEqual([prepEvent, mealEvent]);
    expect(await reminders()).toEqual([["2030-03-01T16:00:00.000Z", 0, false]]);
  });

  it("does not notify again for a restored prep event in the past", async () => {
    await sync();
    await db.admin.query("DELETE FROM calendar.event_reminder");
    await db.admin.query("DELETE FROM calendar.calendar_event WHERE title LIKE '%Thaw%'");

    await reconcileAllMealPlanEvents(db.db, new Date("2030-03-02T00:00:00Z"));

    expect(await reminders()).toEqual([["2030-03-01T16:00:00.000Z", 0, true]]);
  });

  it("moves only the prep event out of the sleep window", async () => {
    await sync({ startTime: "06:30" });

    expect((await events()).map(([, startsAt]) => startsAt)).toEqual([
      "2030-02-28T21:45:00.000Z",
      "2030-03-01T06:30:00.000Z",
    ]);
  });

  const eventIdOf = async (title: string) => {
    const { rows } = await db.admin.query<{ event_id: string }>(
      "SELECT event_id FROM calendar.calendar_event WHERE title = $1",
      [title],
    );
    return rows[0]?.event_id ?? "";
  };

  const patch = async (title: string, changes: Parameters<typeof updateCalendarEvent>[3]) =>
    updateCalendarEvent(db.db, userId, await eventIdOf(title), changes, beforeEverything);

  const move = (title: string, startsAt: string, endsAt: string) =>
    patch(title, { startsAt, endsAt });

  const moveMeal = () =>
    move("Dinner: Fish pie", "2030-03-01T19:30:00.000Z", "2030-03-01T20:00:00.000Z");

  const movePrep = () =>
    move("Thaw fish for dinner: Fish pie", "2030-03-01T12:00:00.000Z", "2030-03-01T12:15:00.000Z");

  const links = async () => {
    const { rows } = await db.admin.query<{
      sub_key: string;
      starts_at: Date;
      time_overridden: boolean;
      planned_date: string;
    }>(
      "SELECT sub_key, starts_at, time_overridden, planned_date::text FROM calendar.source_link ORDER BY sub_key",
    );
    return rows.map((row) => [
      row.sub_key === "meal" ? "meal" : "prep",
      row.starts_at.toISOString(),
      row.time_overridden,
      row.planned_date,
    ]);
  };

  const movedMealEvent = [
    "Dinner: Fish pie",
    "2030-03-01T19:30:00.000Z",
    "2030-03-01T20:00:00.000Z",
  ];
  const movedPrepEvent = [
    "Thaw fish for dinner: Fish pie",
    "2030-03-01T12:00:00.000Z",
    "2030-03-01T12:15:00.000Z",
  ];

  it("stores a moved time on the source link of that event only", async () => {
    await sync();
    await moveMeal();

    expect(await events()).toEqual([prepEvent, movedMealEvent]);
    expect(await links()).toEqual([
      ["meal", "2030-03-01T19:30:00.000Z", true, "2030-03-01"],
      ["prep", "2030-03-01T16:00:00.000Z", false, "2030-03-01"],
    ]);
  });

  it("publishes nothing when a meal plan event is changed", async () => {
    await sync();
    await moveMeal();
    await movePrep();

    const { rows } = await db.admin.query("SELECT 1 FROM outbox.event");
    expect(rows).toEqual([]);
  });

  it("does not override the time for unchanged times or other fields", async () => {
    await sync();
    await patch("Dinner: Fish pie", {
      startsAt: "2030-03-01T18:00:00.000Z",
      endsAt: "2030-03-01T18:30:00.000Z",
    });
    await patch("Dinner: Fish pie", { location: "Kitchen", reminderOffsetsMinutes: [10] });

    expect((await links()).map(([, , isOverridden]) => isOverridden)).toEqual([false, false]);
  });

  it("keeps a moved meal time when the planned meal moves to another day", async () => {
    await sync();
    await moveMeal();
    await sync({ sourceVersion: 2, date: "2030-03-04", foodType: "lunch", startTime: "13:00" });

    expect(await events()).toEqual([
      ["Lunch: Fish pie", "2030-03-01T19:30:00.000Z", "2030-03-01T20:00:00.000Z"],
      ["Thaw fish for lunch: Fish pie", "2030-03-04T11:00:00.000Z", "2030-03-04T11:15:00.000Z"],
    ]);
    expect((await links()).map(([, , , plannedDate]) => plannedDate)).toEqual([
      "2030-03-04",
      "2030-03-04",
    ]);
  });

  it("keeps a moved prep time and does not remind again", async () => {
    await sync();
    await movePrep();
    await tick("2030-03-01T12:00:00.000Z");
    await sync({ sourceVersion: 2, startTime: "19:00" }, new Date("2030-03-01T12:30:00.000Z"));

    expect(await events()).toEqual([
      movedPrepEvent,
      ["Dinner: Fish pie", "2030-03-01T19:00:00.000Z", "2030-03-01T19:30:00.000Z"],
    ]);
    expect(await reminders()).toEqual([["2030-03-01T12:00:00.000Z", 0, false]]);
    expect(await tick("2030-03-01T12:31:00.000Z")).toBe(0);
  });

  it("removes moved events with the planned meal", async () => {
    await sync();
    await moveMeal();
    await movePrep();
    await db.db.$transaction((tx) => removeMealPlanItemEvents(tx, { userId, itemId }));

    expect(await events()).toEqual([]);
    expect(await links()).toEqual([]);
  });

  it("recreates a deleted moved event at the moved time", async () => {
    await sync();
    await moveMeal();
    await db.admin.query("DELETE FROM calendar.calendar_event WHERE title = 'Dinner: Fish pie'");

    expect(await reconcileAllMealPlanEvents(db.db, beforeEverything)).toBe(1);
    expect(await events()).toEqual([prepEvent, movedMealEvent]);
  });

  it("refuses to make a meal event an all-day event", async () => {
    await sync();

    expect(await patch("Dinner: Fish pie", { startDate: "2030-03-01" })).toEqual({
      outcome: "all-day-refused",
    });
  });
});
