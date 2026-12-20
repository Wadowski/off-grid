// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { formatPlanDate } from "./format-plan-date.js";
import { parsePlanDate } from "./parse-plan-date.js";

describe("formatPlanDate", () => {
  it("returns the calendar day that parsePlanDate stored", () => {
    expect(formatPlanDate(parsePlanDate("2026-03-01"))).toBe("2026-03-01");
  });
});
