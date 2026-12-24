// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { orderAllDayFirst } from "./order-all-day-first.js";

describe("orderAllDayFirst", () => {
  it("puts all-day events first and then timed events by start time", () => {
    const events = [
      { id: "late", isAllDay: false, startsAt: "2025-10-23T15:00:00Z" },
      { id: "trip", isAllDay: true, startsAt: "2025-10-23T00:00:00Z" },
      { id: "early", isAllDay: false, startsAt: "2025-10-23T08:00:00Z" },
    ];

    expect(orderAllDayFirst(events).map((event) => event.id)).toEqual(["trip", "early", "late"]);
  });
});
