// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toFolderNoteOptions } from "./to-folder-note-options.js";
import type { FolderNotesRequest } from "./types.js";

const request = (overrides: Partial<FolderNotesRequest> = {}): FolderNotesRequest => ({
  owner: "personal",
  folder: "all",
  query: { search: "", sort: "updated", direction: "desc", tags: [], openTodosOnly: false },
  ...overrides,
});

describe("toFolderNoteOptions", () => {
  it("builds the default personal all-notes query", () => {
    expect(toFolderNoteOptions(request(), null)).toEqual({
      scope: "personal",
      limit: 50,
      sort: "updated",
      direction: "desc",
    });
  });

  it("maps pinned and archived views to their filters", () => {
    expect(toFolderNoteOptions(request({ folder: "pinned" }), null)).toMatchObject({
      pinned: "true",
    });
    expect(toFolderNoteOptions(request({ folder: "archived" }), null)).toMatchObject({
      archived: "true",
    });
  });

  it("maps a folder id to folderId and a family owner to the family scope", () => {
    expect(
      toFolderNoteOptions(request({ owner: "fam-1", folder: "folder-9" }), null),
    ).toMatchObject({ scope: "family", folderId: "folder-9" });
  });

  it("forwards search, tags, open to-dos, sort and cursor", () => {
    expect(
      toFolderNoteOptions(
        request({
          query: {
            search: "gift",
            sort: "created",
            direction: "asc",
            tags: ["recipes"],
            openTodosOnly: true,
          },
        }),
        "cursor-2",
      ),
    ).toMatchObject({
      q: "gift",
      sort: "created",
      direction: "asc",
      tag: ["recipes"],
      hasOpenTodos: "true",
      cursor: "cursor-2",
    });
  });

  it("omits an empty search from the query", () => {
    expect(toFolderNoteOptions(request(), null)).not.toHaveProperty("q");
  });
});
