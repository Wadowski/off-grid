// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isPlanEntryComplete } from "./is-plan-entry-complete.js";

const entry = { date: "2026-03-02", startTime: "08:00", servings: "1" };

describe("isPlanEntryComplete", () => {
  it("needs no servings for an entry that has none of its own", () => {
    expect(isPlanEntryComplete({ date: "2026-03-02", startTime: "08:00" })).toBe(true);
  });

  it.each(["1", "1000"])("accepts %s servings", (servings) => {
    expect(isPlanEntryComplete({ ...entry, servings })).toBe(true);
  });

  it.each(["", "0", "1.5", "1001"])("refuses %j servings", (servings) => {
    expect(isPlanEntryComplete({ ...entry, servings })).toBe(false);
  });

  it.each([{ date: "" }, { startTime: "" }])("refuses %o", (change) => {
    expect(isPlanEntryComplete({ ...entry, ...change })).toBe(false);
  });
});
