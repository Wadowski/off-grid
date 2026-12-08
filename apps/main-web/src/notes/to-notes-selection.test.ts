// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toNotesSelection } from "./to-notes-selection.js";

describe("toNotesSelection", () => {
  it("reads owner, folder and note id from the route", () => {
    expect(
      toNotesSelection({ owner: "family-1", folder: "folder-2", noteId: "note-3" }, ""),
    ).toEqual({
      owner: "family-1",
      folder: "folder-2",
      noteId: "note-3",
      tags: [],
    });
  });

  it("falls back to the personal owner and all notes without params", () => {
    expect(toNotesSelection({}, "")).toEqual({
      owner: "personal",
      folder: "all",
      noteId: null,
      tags: [],
    });
  });

  it("reads every tag from the query string", () => {
    expect(toNotesSelection({ owner: "personal", folder: "all" }, "?tag=a&tag=b").tags).toEqual([
      "a",
      "b",
    ]);
  });
});
