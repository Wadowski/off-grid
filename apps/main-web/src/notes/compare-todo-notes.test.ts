// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { compareTodoNotes } from "./compare-todo-notes.js";
import type { NoteListItem } from "./types.js";

const note = (id: string, todoDueOn: string | null, updatedAt = "2026-01-01T00:00:00.000Z") =>
  ({ id, todoDueOn, updatedAt }) as unknown as NoteListItem;

describe("compareTodoNotes", () => {
  it("puts the earlier end date first and undated notes last", () => {
    expect(compareTodoNotes(note("a", "2026-12-15"), note("b", "2027-01-10"))).toBeLessThan(0);
    expect(compareTodoNotes(note("a", "2027-01-10"), note("b", null))).toBeLessThan(0);
    expect(compareTodoNotes(note("a", null), note("b", "2026-12-15"))).toBeGreaterThan(0);
  });

  it("puts the newer update first inside one end date", () => {
    const older = note("a", "2026-12-15", "2026-01-01T00:00:00.000Z");
    const newer = note("b", "2026-12-15", "2026-03-01T00:00:00.000Z");
    expect(compareTodoNotes(newer, older)).toBeLessThan(0);
  });
});
