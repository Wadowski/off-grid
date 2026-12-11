// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMoveTargets } from "./to-move-targets.js";
import type { NoteFolder, NotesFamily } from "./types.js";

const folder = (id: string, name: string, parentId: string | null = null): NoteFolder =>
  ({ id, name, parentId, noteCount: 2 }) as NoteFolder;

const home: NotesFamily = { id: "family-1", name: "Home" };
const personalFolders = [folder("p-1", "Recipes"), folder("p-2", "Desserts", "p-1")];
const homeFolders = [folder("f-1", "Groceries")];

describe("toMoveTargets", () => {
  it("lists personal first, then one section per family", () => {
    const sections = toMoveTargets({ owner: "personal", folderId: null }, personalFolders, [
      { family: home, folders: homeFolders },
    ]);
    expect(sections.map((section) => section.owner)).toEqual(["personal", "family-1"]);
    expect(sections[0]?.familyName).toBeNull();
    expect(sections[1]?.familyName).toBe("Home");
  });

  it("disables the current folder and not the others", () => {
    const [personal] = toMoveTargets({ owner: "personal", folderId: "p-2" }, personalFolders, []);
    const recipes = personal?.nodes[0];
    expect(recipes?.disabled).toBe(false);
    expect(recipes?.children?.[0]?.disabled).toBe(true);
    expect(personal?.noFolderDisabled).toBe(false);
  });

  it("disables the no-folder row only when the note has no folder in its own owner section", () => {
    const sections = toMoveTargets({ owner: "personal", folderId: null }, personalFolders, [
      { family: home, folders: homeFolders },
    ]);
    expect(sections[0]?.noFolderDisabled).toBe(true);
    expect(sections[1]?.noFolderDisabled).toBe(false);
  });

  it("does not disable any folder in another owner section", () => {
    const sections = toMoveTargets({ owner: "family-1", folderId: "f-1" }, personalFolders, [
      { family: home, folders: homeFolders },
    ]);
    expect(sections[0]?.nodes[0]?.disabled).toBe(false);
    expect(sections[1]?.nodes[0]?.disabled).toBe(true);
  });
});
