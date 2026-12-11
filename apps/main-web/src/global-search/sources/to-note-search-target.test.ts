// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { NoteSearchItem } from "../types.js";
import { toNoteSearchTarget } from "./to-note-search-target.js";

const VIEWER_ID = "viewer-user";
const SHARER_ID = "sharer-user";
const FAMILY_ID = "family-1";
const NOTE_ID = "note-1";

const noteOwnedBy = (overrides: Partial<NoteSearchItem>): NoteSearchItem =>
  ({
    id: NOTE_ID,
    ownerUserId: VIEWER_ID,
    ownerFamilyId: null,
    title: "Dentist questions",
    excerpt: "",
    ...overrides,
  }) as NoteSearchItem;

describe("toNoteSearchTarget", () => {
  it("opens a family note under the family owner", () => {
    const note = noteOwnedBy({ ownerUserId: null, ownerFamilyId: FAMILY_ID });

    expect(toNoteSearchTarget({ note, viewerUserId: VIEWER_ID })).toEqual({
      kind: "note",
      noteId: NOTE_ID,
      owner: FAMILY_ID,
      folder: "all",
    });
  });

  it("opens the viewer's own note under the personal owner", () => {
    const note = noteOwnedBy({});

    expect(toNoteSearchTarget({ note, viewerUserId: VIEWER_ID })).toEqual({
      kind: "note",
      noteId: NOTE_ID,
      owner: "personal",
      folder: "all",
    });
  });

  it("opens a note shared with the viewer under the sharer", () => {
    const note = noteOwnedBy({ ownerUserId: SHARER_ID });

    expect(toNoteSearchTarget({ note, viewerUserId: VIEWER_ID })).toEqual({
      kind: "note",
      noteId: NOTE_ID,
      owner: "shared",
      folder: SHARER_ID,
    });
  });

  it("does not treat a note as its own when the viewer is unknown", () => {
    const note = noteOwnedBy({ ownerUserId: SHARER_ID });

    expect(toNoteSearchTarget({ note, viewerUserId: null })).toMatchObject({
      owner: "shared",
      folder: SHARER_ID,
    });
  });
});
