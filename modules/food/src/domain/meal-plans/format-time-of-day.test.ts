// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { formatTimeOfDay } from "./format-time-of-day.js";
import { parseTimeOfDay } from "./parse-time-of-day.js";

describe("formatTimeOfDay", () => {
  it("returns the clock time that parseTimeOfDay stored", () => {
    expect(formatTimeOfDay(parseTimeOfDay("07:05"))).toBe("07:05");
    expect(formatTimeOfDay(parseTimeOfDay("23:59"))).toBe("23:59");
  });
});
