// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { addPlanDays, weekDates } from "./meal-plan-week.js";

describe("weekDates", () => {
  it("returns the seven days from Monday to Sunday for a mid-week anchor", () => {
    expect(weekDates("2026-03-04")).toEqual([
      "2026-03-02",
      "2026-03-03",
      "2026-03-04",
      "2026-03-05",
      "2026-03-06",
      "2026-03-07",
      "2026-03-08",
    ]);
  });

  it("starts on the same day when the anchor is a Monday", () => {
    expect(weekDates("2026-03-02")[0]).toBe("2026-03-02");
  });

  it("ends on a Sunday when the anchor is a Sunday", () => {
    expect(weekDates("2026-03-08")[6]).toBe("2026-03-08");
  });
});

describe("addPlanDays", () => {
  it("moves across a month boundary", () => {
    expect(addPlanDays("2026-02-28", 1)).toBe("2026-03-01");
    expect(addPlanDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});
