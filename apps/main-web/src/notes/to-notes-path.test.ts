// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toNotesPath } from "./to-notes-path.js";

describe("toNotesPath", () => {
  it("builds the owner and folder path", () => {
    expect(toNotesPath({ owner: "personal", folder: "pinned" })).toBe("/notes/personal/pinned");
  });

  it("defaults the folder to all notes", () => {
    expect(toNotesPath({ owner: "personal" })).toBe("/notes/personal/all");
  });

  it("appends the note id after the folder", () => {
    expect(toNotesPath({ owner: "family-1", folder: "folder-2", noteId: "note-3" })).toBe(
      "/notes/family-1/folder-2/note-3",
    );
  });

  it("repeats the tag query for each tag", () => {
    expect(toNotesPath({ owner: "personal", tags: ["recipes", "soup"] })).toBe(
      "/notes/personal/all?tag=recipes&tag=soup",
    );
  });
});
