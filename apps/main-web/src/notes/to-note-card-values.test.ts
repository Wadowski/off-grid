// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { NoteListItem } from "./types.js";
import { toNoteCardValues } from "./to-note-card-values.js";

const item = (overrides: Partial<NoteListItem> = {}): NoteListItem =>
  ({
    id: "note-1",
    title: "Lasagne",
    updatedAt: "2026-10-25T10:00:00.000Z",
    openTodoCount: 0,
    totalTodoCount: 0,
    pinned: false,
    shared: false,
    ...overrides,
  }) as NoteListItem;

describe("toNoteCardValues", () => {
  it("counts done to-dos only when the note has a checklist", () => {
    expect(toNoteCardValues(item({ openTodoCount: 3, totalTodoCount: 5 })).progress).toEqual({
      done: 2,
      total: 5,
    });
    expect(toNoteCardValues(item()).progress).toBeNull();
  });

  it("marks a note with a blank title as untitled", () => {
    expect(toNoteCardValues(item({ title: "   " })).untitled).toBe(true);
    expect(toNoteCardValues(item()).untitled).toBe(false);
  });

  it("passes the shared flag through", () => {
    expect(toNoteCardValues(item({ shared: true })).shared).toBe(true);
  });
});
