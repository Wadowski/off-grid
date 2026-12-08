// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { LinkableNoteRow, NoteFolderChainRow } from "../types.js";
import { isNoteLive } from "./is-note-live.js";

const FOLDER = "f1";
const PARENT = "p1";

const note = (overrides: Partial<LinkableNoteRow> = {}): LinkableNoteRow => ({
  noteId: "n1",
  familyId: null,
  userId: "u1",
  title: "Plan",
  folderId: null,
  deletedAt: null,
  ...overrides,
});

const folders = (rows: Array<[string, NoteFolderChainRow]>) => new Map(rows);

describe("isNoteLive", () => {
  it("is live for a note in no folder and not trashed", () => {
    expect(isNoteLive(note(), new Map())).toBe(true);
  });

  it("is not live once the note is trashed or removed", () => {
    expect(isNoteLive(note({ deletedAt: new Date() }), new Map())).toBe(false);
  });

  it("is live when its folder and every ancestor are live", () => {
    const rows = folders([
      [FOLDER, { parentId: PARENT, deletedAt: null }],
      [PARENT, { parentId: null, deletedAt: null }],
    ]);

    expect(isNoteLive(note({ folderId: FOLDER }), rows)).toBe(true);
  });

  it("is not live when an ancestor folder is trashed", () => {
    const rows = folders([
      [FOLDER, { parentId: PARENT, deletedAt: null }],
      [PARENT, { parentId: null, deletedAt: new Date() }],
    ]);

    expect(isNoteLive(note({ folderId: FOLDER }), rows)).toBe(false);
  });

  it("is not live when the folder row is missing", () => {
    expect(isNoteLive(note({ folderId: FOLDER }), new Map())).toBe(false);
  });

  it("is not live when the chain is deeper than the folder depth", () => {
    const rows = folders(
      ["a", "b", "c", "d", "e", "f"].map((id, index, ids) => [
        id,
        { parentId: ids[index + 1] ?? null, deletedAt: null },
      ]),
    );

    expect(isNoteLive(note({ folderId: "a" }), rows)).toBe(false);
  });

  it("is live at the deepest folder level allowed", () => {
    const rows = folders(
      ["a", "b", "c", "d", "e"].map((id, index, ids) => [
        id,
        { parentId: ids[index + 1] ?? null, deletedAt: null },
      ]),
    );

    expect(isNoteLive(note({ folderId: "a" }), rows)).toBe(true);
  });
});
