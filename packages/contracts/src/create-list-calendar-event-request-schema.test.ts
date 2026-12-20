// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { createListCalendarEventRequestSchema } from "./create-list-calendar-event-request-schema.js";

const calendarId = "3b6f0c52-9d1a-4e7b-8f2a-6c1d9e4b7a10";

const timed = {
  calendarId,
  isAllDay: false,
  startsAt: "2026-11-20T09:00:00Z",
  endsAt: "2026-11-20T10:30:00+01:00",
};

describe("createListCalendarEventRequestSchema", () => {
  it("accepts a timed event without a title", () => {
    expect(createListCalendarEventRequestSchema.safeParse(timed).success).toBe(true);
  });

  it("accepts an all-day event with a title, location and reminders", () => {
    expect(
      createListCalendarEventRequestSchema.safeParse({
        calendarId,
        title: "Market",
        location: "Town square",
        reminderOffsetsMinutes: [30],
        isAllDay: true,
        startDate: "2026-11-20",
        endDate: "2026-11-20",
      }).success,
    ).toBe(true);
  });

  it("refuses a calendar id that is not a uuid", () => {
    expect(
      createListCalendarEventRequestSchema.safeParse({ ...timed, calendarId: "home" }).success,
    ).toBe(false);
  });

  it("refuses an end before the start", () => {
    expect(
      createListCalendarEventRequestSchema.safeParse({
        ...timed,
        startsAt: "2026-11-20T11:00:00Z",
        endsAt: "2026-11-20T10:00:00Z",
      }).success,
    ).toBe(false);
  });

  it("refuses keys it does not know", () => {
    expect(
      createListCalendarEventRequestSchema.safeParse({ ...timed, familyId: calendarId }).success,
    ).toBe(false);
  });

  it("refuses an empty title", () => {
    expect(createListCalendarEventRequestSchema.safeParse({ ...timed, title: " " }).success).toBe(
      false,
    );
  });
});
