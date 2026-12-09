// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { NoteFolder, NoteListItem } from "./types.js";
import { toNoteCardLabel } from "./to-note-card-label.js";

const folders = [{ id: "folder-1", name: "Recipes" }] as unknown as readonly NoteFolder[];
const families = [{ id: "family-1", name: "Kowalski" }];

const item = (overrides: Partial<NoteListItem>) =>
  ({ folderId: null, ownerFamilyId: null, ...overrides }) as NoteListItem;

const folderItem = (folderId: string) => item({ folderId: folderId as NoteListItem["folderId"] });

describe("toNoteCardLabel", () => {
  it("uses the folder name when the note is in a folder", () => {
    expect(toNoteCardLabel(folderItem("folder-1"), folders, families)).toBe("Recipes");
  });

  it("returns null for a personal note outside any folder", () => {
    expect(toNoteCardLabel(item({}), [], families)).toBeNull();
  });

  it("uses the family name for a family note outside any folder", () => {
    expect(toNoteCardLabel(item({ ownerFamilyId: "family-1" }), [], families)).toBe("Kowalski");
  });
});
