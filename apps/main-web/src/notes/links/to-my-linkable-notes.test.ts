// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { NoteListItem } from "../types.js";
import { toMyLinkableNotes } from "./to-my-linkable-notes.js";

const note = (id: string, ownerUserId: string, ownerFamilyId: string | null) =>
  ({ id, ownerUserId, ownerFamilyId }) as unknown as NoteListItem;

describe("toMyLinkableNotes", () => {
  const notes = [
    note("own-personal", "me", null),
    note("someone-personal-shared", "anna", null),
    note("own-in-active-family", "me", "home"),
    note("family-member-note", "cara", "home"),
    note("note-of-other-family", "cara", "work"),
  ];

  it("keeps own personal notes and notes of the active family", () => {
    expect(toMyLinkableNotes(notes, "me", "home").map((item) => item.id)).toEqual([
      "own-personal",
      "own-in-active-family",
      "family-member-note",
    ]);
  });

  it("keeps only own personal notes when no family is active", () => {
    expect(toMyLinkableNotes(notes, "me", undefined).map((item) => item.id)).toEqual([
      "own-personal",
    ]);
  });
});
