// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { formatWeekRange } from "./format-week-range.js";

describe("formatWeekRange", () => {
  it("names the month once within a month", () => {
    expect(formatWeekRange("2026-12-21", "2026-12-27")).toBe("Dec 21 – 27");
  });

  it("names both months across a month boundary", () => {
    expect(formatWeekRange("2026-03-30", "2026-04-05")).toBe("Mar 30 – Apr 5");
  });

  it("names both months across a year boundary", () => {
    expect(formatWeekRange("2026-12-28", "2027-01-03")).toBe("Dec 28 – Jan 3");
  });
});
