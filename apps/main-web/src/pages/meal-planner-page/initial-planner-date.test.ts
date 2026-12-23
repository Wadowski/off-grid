// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toPlanDate } from "../../food/meal-plan-week.js";
import { initialPlannerDate } from "./initial-planner-date.js";

describe("initialPlannerDate", () => {
  it("takes a requested day", () => {
    expect(initialPlannerDate("2026-03-02")).toBe("2026-03-02");
  });

  it.each([null, "soon", "2026-13-45", "2026-02-30"])("falls back to today for %s", (value) => {
    expect(initialPlannerDate(value)).toBe(toPlanDate(new Date()));
  });
});
