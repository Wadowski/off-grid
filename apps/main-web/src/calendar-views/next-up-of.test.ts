// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarIdSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { nextUpOf } from "./next-up-of.js";
import type { CalendarViewEvent } from "./use-calendar-view.js";

const event = (id: string, start: string, end: string, isAllDay = false): CalendarViewEvent => ({
  id: id as CalendarViewEvent["id"],
  calendarId: calendarIdSchema.parse("9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f"),
  calendarName: "Studio",
  calendarColor: "teal",
  readOnly: false,
  title: id,
  location: null,
  description: null,
  isAllDay,
  startsAt: `2025-10-23T${start}:00Z`,
  endsAt: `2025-10-23T${end}:00Z`,
  startDate: null,
  endDate: null,
});

const EVENTS = [
  event("late", "15:00", "16:00"),
  event("holiday", "00:00", "23:59", true),
  event("early", "08:00", "09:00"),
];

describe("nextUpOf", () => {
  it("picks the first timed event of today that has not ended yet", () => {
    const next = nextUpOf(EVENTS, "2025-10-23", "2025-10-23", new Date("2025-10-23T10:00:00Z"));

    expect(next?.title).toBe("late");
  });

  it("picks the first timed event of another day whatever the clock says", () => {
    const next = nextUpOf(EVENTS, "2025-10-23", "2025-10-22", new Date("2025-10-22T23:00:00Z"));

    expect(next?.title).toBe("early");
  });

  it("finds nothing once every timed event of today has ended", () => {
    const next = nextUpOf(EVENTS, "2025-10-23", "2025-10-23", new Date("2025-10-23T20:00:00Z"));

    expect(next).toBeUndefined();
  });
});
