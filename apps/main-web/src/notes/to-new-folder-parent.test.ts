// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toNewFolderParent } from "./to-new-folder-parent.js";
import type { NoteFolder, NoteSelection } from "./types.js";

const folder = (id: string, name: string) =>
  ({ id, name, parentId: null, noteCount: 0 }) as NoteFolder;
const selectionIn = (folderId: string): NoteSelection => ({
  owner: "personal",
  folder: folderId,
  noteId: null,
  tags: [],
});

describe("toNewFolderParent", () => {
  it("chooses the selected folder as the parent", () => {
    const parent = toNewFolderParent(selectionIn("f-1"), [folder("f-1", "Recipes")]);
    expect(parent?.name).toBe("Recipes");
  });

  it("chooses no parent when a smart view is selected", () => {
    expect(toNewFolderParent(selectionIn("all"), [folder("f-1", "Recipes")])).toBeNull();
  });
});
