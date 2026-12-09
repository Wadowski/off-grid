// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { SharedNoteEntry } from "../../types.js";
import { groupSharedNotesBySharer } from "./group-shared-notes-by-sharer.js";

const entry = (overrides: Partial<SharedNoteEntry>): SharedNoteEntry => ({
  sharedByUserId: "ben",
  sharedByDisplayName: "Ben",
  noteId: "n1",
  title: "Plan",
  excerpt: "Milk",
  color: null,
  accessType: "view",
  updatedAt: new Date("2026-01-02T00:00:00Z"),
  ...overrides,
});

describe("groupSharedNotesBySharer", () => {
  it("returns no groups for no entries", () => {
    expect(groupSharedNotesBySharer([])).toEqual([]);
  });

  it("groups notes by the person who shared them, groups by name, newest note first", () => {
    const groups = groupSharedNotesBySharer([
      entry({ noteId: "old", updatedAt: new Date("2026-01-01T00:00:00Z") }),
      entry({ sharedByUserId: "anna", sharedByDisplayName: "Anna", noteId: "a1" }),
      entry({ noteId: "new", updatedAt: new Date("2026-01-03T00:00:00Z") }),
    ]);

    expect(groups.map((group) => group.sharedByDisplayName)).toEqual(["Anna", "Ben"]);
    expect(groups[1]?.notes.map((note) => note.id)).toEqual(["new", "old"]);
  });
});
