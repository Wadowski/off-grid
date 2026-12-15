// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { columnSpanInWeek } from "./week-grid-range.js";

describe("columnSpanInWeek", () => {
  const week = [
    "2025-10-20",
    "2025-10-21",
    "2025-10-22",
    "2025-10-23",
    "2025-10-24",
    "2025-10-25",
    "2025-10-26",
  ];

  it("returns the columns an all-day event covers", () => {
    expect(columnSpanInWeek("2025-10-23", "2025-10-25", week)).toEqual({
      startColumn: 3,
      endColumn: 5,
    });
  });

  it("clips an event that starts before or ends after the week", () => {
    expect(columnSpanInWeek("2025-10-18", "2025-10-21", week)).toEqual({
      startColumn: 0,
      endColumn: 1,
    });
    expect(columnSpanInWeek("2025-10-25", "2025-10-30", week)).toEqual({
      startColumn: 5,
      endColumn: 6,
    });
  });

  it("returns null for an event outside the week", () => {
    expect(columnSpanInWeek("2025-10-27", "2025-10-28", week)).toBeNull();
  });
});
