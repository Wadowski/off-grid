// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createCalendarTestApp } from "../../../test/create-calendar-test-app.js";
import { startCalendarTestDatabase } from "../../../test/start-calendar-test-database.js";
import type { CalendarTestDatabase } from "../../../test/types.js";

const PRIVATE_TITLE = "Private dinner with the doctor";

describe("GET /calendar/events", { timeout: 60_000 }, () => {
  let db: CalendarTestDatabase;
  let app: FastifyInstance;
  const anna = randomUUID();
  const stranger = randomUUID();

  beforeAll(async () => {
    db = await startCalendarTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    app = await createCalendarTestApp(db);
    await db.admin.query(
      "INSERT INTO calendar.calendar (calendar_id, user_id, name, color) VALUES ($1, $2, 'Work', 'teal')",
      [randomUUID(), anna],
    );
    for (const [title, startsAt] of [
      [PRIVATE_TITLE, "2026-11-18T09:00:00Z"],
      ["Standup", "2026-11-19T09:00:00Z"],
    ] as const) {
      await db.admin.query(
        `INSERT INTO calendar.calendar_event (event_id, calendar_id, user_id, title, starts_at, ends_at)
         SELECT $1, calendar_id, user_id, $3, $4, $4 FROM calendar.calendar WHERE user_id = $2`,
        [randomUUID(), anna, title, startsAt],
      );
    }
  });

  afterEach(async () => {
    await app.close();
  });

  const get = (url: string, userId: string | null = anna) =>
    app.inject({
      method: "GET",
      url,
      ...(userId === null ? {} : { headers: { "x-user-id": userId } }),
    });

  it("answers the visible events with the calendar name and color and the next cursor", async () => {
    const response = await get("/calendar/events?from=2026-11-01&limit=1");

    expect(response.statusCode).toBe(200);
    const body = response.json<{
      events: { title: string; calendarName: string; calendarColor: string }[];
      nextCursor: string | null;
    }>();
    expect(body.events).toEqual([
      expect.objectContaining({
        title: PRIVATE_TITLE,
        calendarName: "Work",
        calendarColor: "teal",
      }),
    ]);
    expect(body.nextCursor).toEqual(expect.any(String));
  });

  it("answers the next page for the cursor of the first", async () => {
    const first = (await get("/calendar/events?from=2026-11-01&limit=1")).json<{
      nextCursor: string;
    }>();

    const response = await get(
      `/calendar/events?from=2026-11-01&limit=1&cursor=${encodeURIComponent(first.nextCursor)}`,
    );

    const body = response.json<{ events: { title: string }[]; nextCursor: string | null }>();
    expect(body.events.map((event) => event.title)).toEqual(["Standup"]);
    expect(body.nextCursor).toBeNull();
  });

  it("filters by the title text", async () => {
    const response = await get("/calendar/events?from=2026-11-01&query=stand");

    expect(response.json<{ events: { title: string }[] }>().events.map((e) => e.title)).toEqual([
      "Standup",
    ]);
  });

  it("does not list the events of another person", async () => {
    const response = await get("/calendar/events?from=2026-11-01", stranger);

    expect(response.statusCode).toBe(200);
    expect(response.json<{ events: unknown[] }>().events).toEqual([]);
    expect(response.body).not.toContain(PRIVATE_TITLE);
  });

  it("answers 401 without a signed-in person", async () => {
    expect((await get("/calendar/events", null)).statusCode).toBe(401);
  });

  it("answers the upcoming events first and then the past events in search order", async () => {
    const first = (await get("/calendar/events?from=2026-11-01&order=search&limit=1")).json<{
      events: { title: string }[];
      nextCursor: string;
    }>();
    const second = await get(
      `/calendar/events?from=2026-11-01&order=search&limit=1&cursor=${encodeURIComponent(first.nextCursor)}`,
    );

    expect(first.events.map((event) => event.title)).toEqual([PRIVATE_TITLE]);
    expect(
      second.json<{ events: { title: string }[] }>().events.map((event) => event.title),
    ).toEqual(["Standup"]);
  });

  it("lists past events newest first and finds a past event by its title in search order", async () => {
    const all = await get("/calendar/events?from=2026-11-20&order=search");
    const matching = await get("/calendar/events?from=2026-11-20&order=search&query=private");

    expect(all.json<{ events: { title: string }[] }>().events.map((event) => event.title)).toEqual([
      "Standup",
      PRIVATE_TITLE,
    ]);
    expect(
      matching.json<{ events: { title: string }[] }>().events.map((event) => event.title),
    ).toEqual([PRIVATE_TITLE]);
  });

  it("answers 400 for a cursor that belongs to the other order", async () => {
    const searchCursor = (await get("/calendar/events?from=2026-11-01&order=search&limit=1")).json<{
      nextCursor: string;
    }>().nextCursor;
    const startCursor = (await get("/calendar/events?from=2026-11-01&limit=1")).json<{
      nextCursor: string;
    }>().nextCursor;

    const startOrderWithSearchCursor = await get(
      `/calendar/events?from=2026-11-01&cursor=${encodeURIComponent(searchCursor)}`,
    );
    const searchOrderWithStartCursor = await get(
      `/calendar/events?from=2026-11-01&order=search&cursor=${encodeURIComponent(startCursor)}`,
    );

    expect(startOrderWithSearchCursor.statusCode).toBe(400);
    expect(searchOrderWithStartCursor.statusCode).toBe(400);
  });

  it.each([
    "limit=0",
    "limit=51",
    "from=tomorrow",
    "cursor=not-a-cursor",
    "cursor=%20",
    "order=relevance",
  ])("answers 400 for %s", async (parameter) => {
    const response = await get(`/calendar/events?${parameter}`);

    expect(response.statusCode).toBe(400);
    expect(response.body).not.toContain(PRIVATE_TITLE);
  });
});
