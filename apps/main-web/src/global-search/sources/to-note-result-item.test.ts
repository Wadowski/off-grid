// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { NoteSearchItem } from "../types.js";
import { toNoteResultItem } from "./to-note-result-item.js";

const VIEWER_ID = "viewer-user";

const noteWith = (overrides: Partial<NoteSearchItem>): NoteSearchItem =>
  ({
    id: "note-1",
    ownerUserId: VIEWER_ID,
    ownerFamilyId: null,
    title: "Dentist questions",
    excerpt: "Ask about the crown",
    ...overrides,
  }) as NoteSearchItem;

describe("toNoteResultItem", () => {
  it("builds a note row keyed by the note id, with the excerpt as subtitle", () => {
    expect(toNoteResultItem({ note: noteWith({}), viewerUserId: VIEWER_ID })).toEqual({
      sourceId: "notes",
      key: "notes:note-1",
      title: "Dentist questions",
      subtitle: { kind: "text", value: "Ask about the crown" },
      iconKind: "note",
      target: { kind: "note", noteId: "note-1", owner: "personal", folder: "all" },
    });
  });

  it("has no subtitle when the note has no excerpt", () => {
    const item = toNoteResultItem({ note: noteWith({ excerpt: "" }), viewerUserId: VIEWER_ID });

    expect(item.subtitle).toBeNull();
  });
});
