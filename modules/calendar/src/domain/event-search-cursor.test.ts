// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { encodeEventSearchCursor } from "./encode-event-search-cursor.js";
import { eventSearchCursorSchema } from "./event-search-cursor-schema.js";

const EVENT_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f";

describe("event search cursor", () => {
  it("round-trips the start and the event id", () => {
    const cursor = { startsAt: new Date("2026-11-18T09:00:00.000Z"), eventId: EVENT_ID };

    expect(eventSearchCursorSchema.parse(encodeEventSearchCursor(cursor))).toEqual(cursor);
  });

  it("round-trips the phase with the start and the event id", () => {
    const cursor = {
      phase: "past" as const,
      startsAt: new Date("2026-10-10T09:00:00.000Z"),
      eventId: EVENT_ID,
    };

    expect(eventSearchCursorSchema.parse(encodeEventSearchCursor(cursor))).toEqual(cursor);
  });

  it.each(["", "not a cursor", "bm90LWEtY3Vyc29y", "!!!"])("rejects %j", (value) => {
    expect(eventSearchCursorSchema.safeParse(value).success).toBe(false);
  });

  it("rejects a cursor whose phase is not upcoming or past", () => {
    const value = Buffer.from(
      `later|2026-10-10T09:00:00.000Z|${EVENT_ID}`,
    ).toString("base64url");

    expect(eventSearchCursorSchema.safeParse(value).success).toBe(false);
  });
});
