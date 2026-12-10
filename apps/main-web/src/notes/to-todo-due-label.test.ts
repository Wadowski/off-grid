// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toTodoDueLabel } from "./to-todo-due-label.js";

const TODAY = "2026-12-10";

describe("toTodoDueLabel", () => {
  it("has no label for a to-do without an end date", () => {
    expect(toTodoDueLabel(null, TODAY)).toEqual({ kind: "none", date: null });
  });

  it("marks a day before today as overdue", () => {
    expect(toTodoDueLabel("2026-11-01", TODAY)).toEqual({ kind: "overdue", date: "2026-11-01" });
  });

  it("marks today as today", () => {
    expect(toTodoDueLabel(TODAY, TODAY)).toEqual({ kind: "today", date: TODAY });
  });

  it("marks a later day as upcoming, across the year end", () => {
    expect(toTodoDueLabel("2027-01-03", TODAY)).toEqual({ kind: "upcoming", date: "2027-01-03" });
    expect(toTodoDueLabel("2026-12-11", TODAY)).toEqual({ kind: "upcoming", date: "2026-12-11" });
  });
});
