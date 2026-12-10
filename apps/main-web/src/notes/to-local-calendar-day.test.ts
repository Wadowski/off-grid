// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toLocalCalendarDay } from "./to-local-calendar-day.js";

describe("toLocalCalendarDay", () => {
  it("formats the local calendar day with two-digit month and day", () => {
    expect(toLocalCalendarDay(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
    expect(toLocalCalendarDay(new Date(2026, 11, 20, 0, 10))).toBe("2026-12-20");
  });
});
