// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startCalendarTestDatabase } from "../../../test/start-calendar-test-database.js";
import type { CalendarTestDatabase } from "../../../test/types.js";
import { eventSearchCursorSchema } from "../../domain/event-search-cursor-schema.js";
import { inviteEventGuest } from "../event-guests/invite-event-guest.js";
import { searchCalendarEvents } from "./search-calendar-events.js";

const noFilter = {
  query: undefined,
  from: "2026-11-01",
  limit: 25,
  cursor: undefined,
  order: "start" as const,
};
const searchOrder = { ...noFilter, order: "search" as const };

describe("searchCalendarEvents", { timeout: 60_000 }, () => {
  let db: CalendarTestDatabase;
  const anna = randomUUID();
  const ben = randomUUID();
  const stranger = randomUUID();
  const familyId = randomUUID();
  const annaCalendarId = randomUUID();
  const familyCalendarId = randomUUID();
  const benCalendarId = randomUUID();

  beforeAll(async () => {
    db = await startCalendarTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await db.admin.query("TRUNCATE outbox.event");
    await db.admin.query(
      "INSERT INTO calendar.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, true), ($1, $3, 1, true)",
      [familyId, anna, ben],
    );
    await db.admin.query(
      "INSERT INTO calendar.calendar (calendar_id, user_id, name, color) VALUES ($1, $2, 'Work', 'blue'), ($3, $4, 'Ben private', 'rose')",
      [annaCalendarId, anna, benCalendarId, ben],
    );
    await db.admin.query(
      "INSERT INTO calendar.calendar (calendar_id, family_id, name, color) VALUES ($1, $2, 'Family', 'teal')",
      [familyCalendarId, familyId],
    );
  });

  const addOwnEvent = async (
    calendarId: string,
    userId: string,
    title: string,
    startsAt: string,
    endsAt = startsAt,
  ): Promise<string> => {
    const eventId = randomUUID();
    await db.admin.query(
      "INSERT INTO calendar.calendar_event (event_id, calendar_id, user_id, title, starts_at, ends_at) VALUES ($1, $2, $3, $4, $5, $6)",
      [eventId, calendarId, userId, title, startsAt, endsAt],
    );
    return eventId;
  };

  const addFamilyEvent = async (title: string, startsAt: string): Promise<string> => {
    const eventId = randomUUID();
    await db.admin.query(
      "INSERT INTO calendar.calendar_event (event_id, calendar_id, family_id, title, starts_at, ends_at) VALUES ($1, $2, $3, $4, $5, $5)",
      [eventId, familyCalendarId, familyId, title, startsAt],
    );
    return eventId;
  };

  const titlesOf = async (
    userId: string,
    input: Parameters<typeof searchCalendarEvents>[2] = noFilter,
  ) => (await searchCalendarEvents(db.db, userId, input)).events.map((event) => event.title);

  it("lists the own and the family events ordered by start", async () => {
    await addOwnEvent(annaCalendarId, anna, "Later", "2026-11-20T10:00:00Z");
    await addFamilyEvent("Family dinner", "2026-11-18T18:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "Earlier", "2026-11-10T10:00:00Z");

    expect(await titlesOf(anna)).toEqual(["Earlier", "Family dinner", "Later"]);
  });

  it("returns the calendar name and color with each event", async () => {
    await addOwnEvent(annaCalendarId, anna, "Standup", "2026-11-18T09:00:00Z");

    const page = await searchCalendarEvents(db.db, anna, noFilter);

    expect(page.events[0]).toMatchObject({ calendarName: "Work", calendarColor: "blue" });
    expect(page.nextCursor).toBeNull();
  });

  it("does not list the private event of another person", async () => {
    await addOwnEvent(benCalendarId, ben, "Ben doctor", "2026-11-18T09:00:00Z");

    expect(await titlesOf(anna)).toEqual([]);
    expect(await titlesOf(stranger)).toEqual([]);
    expect(await titlesOf(ben)).toEqual(["Ben doctor"]);
  });

  it("lists an event the person is invited to as a read-only guest", async () => {
    const eventId = await addOwnEvent(benCalendarId, ben, "Ben party", "2026-11-18T09:00:00Z");
    await inviteEventGuest(db.db, ben, eventId, anna);

    const page = await searchCalendarEvents(db.db, anna, noFilter);

    expect(page.events.map((event) => event.title)).toEqual(["Ben party"]);
    expect(page.events[0]?.readOnly).toBe(true);
  });

  it("matches the title regardless of case and treats wildcards as plain text", async () => {
    await addOwnEvent(annaCalendarId, anna, "Dentist check", "2026-11-18T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "100% effort", "2026-11-19T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "Plain", "2026-11-20T09:00:00Z");

    expect(await titlesOf(anna, { ...noFilter, query: "DENT" })).toEqual(["Dentist check"]);
    expect(await titlesOf(anna, { ...noFilter, query: "%" })).toEqual(["100% effort"]);
  });

  it("matches a literal underscore and a literal backslash and nothing else", async () => {
    await addOwnEvent(annaCalendarId, anna, "snake_case plan", "2026-11-18T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "snakeXcase plan", "2026-11-19T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "C:\\temp folder", "2026-11-20T09:00:00Z");

    expect(await titlesOf(anna, { ...noFilter, query: "snake_case" })).toEqual(["snake_case plan"]);
    expect(await titlesOf(anna, { ...noFilter, query: "_" })).toEqual(["snake_case plan"]);
    expect(await titlesOf(anna, { ...noFilter, query: "\\" })).toEqual(["C:\\temp folder"]);
    expect(await titlesOf(anna, { ...noFilter, query: "C:\\t" })).toEqual(["C:\\temp folder"]);
  });

  it("skips events that ended before the start date and keeps one that spans it", async () => {
    await addOwnEvent(annaCalendarId, anna, "Past", "2026-10-10T09:00:00Z");
    await addOwnEvent(
      annaCalendarId,
      anna,
      "Spans",
      "2026-10-30T09:00:00Z",
      "2026-11-02T09:00:00Z",
    );

    expect(await titlesOf(anna)).toEqual(["Spans"]);
  });

  it("pages with a cursor and ends with a null cursor", async () => {
    await addOwnEvent(annaCalendarId, anna, "One", "2026-11-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "Two", "2026-11-11T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "Three", "2026-11-12T09:00:00Z");

    const first = await searchCalendarEvents(db.db, anna, { ...noFilter, limit: 2 });
    const cursor = eventSearchCursorSchema.parse(first.nextCursor);
    const second = await searchCalendarEvents(db.db, anna, { ...noFilter, limit: 2, cursor });

    expect(first.events.map((event) => event.title)).toEqual(["One", "Two"]);
    expect(second.events.map((event) => event.title)).toEqual(["Three"]);
    expect(second.nextCursor).toBeNull();
  });

  it("does not repeat or skip events that start at the same moment", async () => {
    const titles = ["A", "B", "C", "D"];
    for (const title of titles) {
      await addOwnEvent(annaCalendarId, anna, title, "2026-11-10T09:00:00Z");
    }

    const seen: string[] = [];
    let page = await searchCalendarEvents(db.db, anna, { ...noFilter, limit: 1 });
    seen.push(...page.events.map((event) => event.title));
    while (page.nextCursor !== null) {
      const cursor = eventSearchCursorSchema.parse(page.nextCursor);
      page = await searchCalendarEvents(db.db, anna, { ...noFilter, limit: 1, cursor });
      seen.push(...page.events.map((event) => event.title));
    }

    expect([...seen].sort()).toEqual(titles);
  });

  it("starts today in the person's time zone when no start date is given", async () => {
    await addOwnEvent(annaCalendarId, anna, "Long ago", "2020-01-01T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "Far ahead", "2099-01-01T09:00:00Z");

    expect(await titlesOf(anna, { ...noFilter, from: undefined })).toEqual(["Far ahead"]);
  });

  it("lists upcoming events first and then past events, newest first, in search order", async () => {
    await addOwnEvent(annaCalendarId, anna, "Older", "2026-09-01T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "Old", "2026-10-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "Later", "2026-11-20T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "Soon", "2026-11-10T09:00:00Z");

    expect(await titlesOf(anna, searchOrder)).toEqual(["Soon", "Later", "Old", "Older"]);
  });

  it("finds a past event by a piece of its title in search order", async () => {
    await addOwnEvent(annaCalendarId, anna, "Dentist 2025", "2026-10-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "Team sync", "2026-10-11T09:00:00Z");

    expect(await titlesOf(anna, { ...searchOrder, query: "DENT" })).toEqual(["Dentist 2025"]);
  });

  it("counts an event that spans the start date as upcoming in search order", async () => {
    await addOwnEvent(annaCalendarId, anna, "Old", "2026-10-10T09:00:00Z");
    await addOwnEvent(
      annaCalendarId,
      anna,
      "Spans",
      "2026-10-30T09:00:00Z",
      "2026-11-02T09:00:00Z",
    );

    expect(await titlesOf(anna, searchOrder)).toEqual(["Spans", "Old"]);
  });

  it("pages across the upcoming and past boundary without repeats or skips", async () => {
    await addOwnEvent(annaCalendarId, anna, "U1", "2026-11-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "U2", "2026-11-11T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "U3", "2026-11-11T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P1", "2026-10-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P2", "2026-10-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P3", "2026-09-01T09:00:00Z");

    const seen: string[] = [];
    let page = await searchCalendarEvents(db.db, anna, { ...searchOrder, limit: 2 });
    seen.push(...page.events.map((event) => event.title));
    while (page.nextCursor !== null) {
      const cursor = eventSearchCursorSchema.parse(page.nextCursor);
      page = await searchCalendarEvents(db.db, anna, { ...searchOrder, limit: 2, cursor });
      seen.push(...page.events.map((event) => event.title));
    }

    expect(seen.slice(0, 3).sort()).toEqual(["U1", "U2", "U3"]);
    expect(seen.slice(3, 5).sort()).toEqual(["P1", "P2"]);
    expect(seen[5]).toBe("P3");
    expect([...seen].sort()).toEqual(["P1", "P2", "P3", "U1", "U2", "U3"]);
  });

  it("walks every page of limit 2 in the full search order across the boundary", async () => {
    await addOwnEvent(annaCalendarId, anna, "U1", "2026-11-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "U2", "2026-11-11T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "U3", "2026-11-12T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P1", "2026-10-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P2", "2026-10-11T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P3", "2026-09-01T09:00:00Z");

    const full = await titlesOf(anna, { ...searchOrder, limit: 100 });
    expect(full).toEqual(["U1", "U2", "U3", "P2", "P1", "P3"]);

    const walked: string[] = [];
    let page = await searchCalendarEvents(db.db, anna, { ...searchOrder, limit: 2 });
    walked.push(...page.events.map((event) => event.title));
    while (page.nextCursor !== null) {
      const cursor = eventSearchCursorSchema.parse(page.nextCursor);
      page = await searchCalendarEvents(db.db, anna, { ...searchOrder, limit: 2, cursor });
      walked.push(...page.events.map((event) => event.title));
    }

    expect(walked).toEqual(full);
    expect(page.nextCursor).toBeNull();
  });

  it("hands over to past events with an upcoming cursor when limit equals the upcoming count", async () => {
    await addOwnEvent(annaCalendarId, anna, "U1", "2026-11-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "U2", "2026-11-11T09:00:00Z");
    const lastUpcomingId = await addOwnEvent(annaCalendarId, anna, "U3", "2026-11-12T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P1", "2026-10-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P2", "2026-10-11T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P3", "2026-09-01T09:00:00Z");

    const first = await searchCalendarEvents(db.db, anna, { ...searchOrder, limit: 3 });
    expect(first.events.map((event) => event.title)).toEqual(["U1", "U2", "U3"]);
    const cursor = eventSearchCursorSchema.parse(first.nextCursor);
    expect(cursor.phase).toBe("upcoming");
    expect(cursor.eventId).toBe(lastUpcomingId);

    const second = await searchCalendarEvents(db.db, anna, { ...searchOrder, limit: 3, cursor });
    expect(second.events.map((event) => event.title)).toEqual(["P2", "P1", "P3"]);
    expect(second.nextCursor).toBeNull();
  });

  it("does not lose the past events when a page fills with upcoming events", async () => {
    await addOwnEvent(annaCalendarId, anna, "U1", "2026-11-10T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "U2", "2026-11-11T09:00:00Z");
    await addOwnEvent(annaCalendarId, anna, "P1", "2026-10-10T09:00:00Z");

    const first = await searchCalendarEvents(db.db, anna, { ...searchOrder, limit: 2 });
    const cursor = eventSearchCursorSchema.parse(first.nextCursor);
    const second = await searchCalendarEvents(db.db, anna, { ...searchOrder, limit: 2, cursor });

    expect(first.events.map((event) => event.title)).toEqual(["U1", "U2"]);
    expect(second.events.map((event) => event.title)).toEqual(["P1"]);
    expect(second.nextCursor).toBeNull();
  });

  it("shows a shared past event to a guest and hides it from a non-member in search order", async () => {
    const eventId = await addOwnEvent(benCalendarId, ben, "Ben past", "2026-10-10T09:00:00Z");
    await addOwnEvent(benCalendarId, ben, "Ben private past", "2026-10-11T09:00:00Z");
    await inviteEventGuest(db.db, ben, eventId, anna);

    expect(await titlesOf(anna, searchOrder)).toEqual(["Ben past"]);
    expect(await titlesOf(stranger, searchOrder)).toEqual([]);
  });
});
