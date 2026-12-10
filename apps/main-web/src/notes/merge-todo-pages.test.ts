// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { mergeTodoPages } from "./merge-todo-pages.js";
import type { NoteListItem } from "./types.js";

const item = (id: string, updatedAt: string, todoDueOn: string | null = null): NoteListItem =>
  ({ id, updatedAt, todoDueOn }) as unknown as NoteListItem;

describe("mergeTodoPages", () => {
  it("orders undated notes of every source by update time, newest first", () => {
    const merged = mergeTodoPages([
      [item("a", "2026-01-01T00:00:00.000Z"), item("b", "2026-03-01T00:00:00.000Z")],
      [item("c", "2026-02-01T00:00:00.000Z")],
    ]);
    expect(merged.map((note) => note.id)).toEqual(["b", "c", "a"]);
  });

  it("orders notes with the same update time by the larger id first", () => {
    const at = "2026-01-01T00:00:00.000Z";
    const merged = mergeTodoPages([[item("a", at)], [item("b", at)]]);
    expect(merged.map((note) => note.id)).toEqual(["b", "a"]);
  });

  it("puts dated notes by end date before undated ones, across sources", () => {
    const merged = mergeTodoPages([
      [
        item("undated", "2026-03-01T00:00:00.000Z"),
        item("later", "2026-01-01T00:00:00.000Z", "2027-01-10"),
      ],
      [item("soon", "2026-01-01T00:00:00.000Z", "2026-12-15")],
    ]);
    expect(merged.map((note) => note.id)).toEqual(["soon", "later", "undated"]);
  });

  it("returns an empty list when no source has notes", () => {
    expect(mergeTodoPages([[], []])).toEqual([]);
  });
});
