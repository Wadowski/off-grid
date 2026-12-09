// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toNoteListQuery } from "./to-note-list-query.js";

const selection = (overrides: Partial<Parameters<typeof toNoteListQuery>[0]> = {}) => ({
  owner: "personal",
  folder: "all",
  noteId: null,
  tags: [],
  ...overrides,
});

describe("toNoteListQuery", () => {
  it("lists all personal notes sorted by the chosen sort", () => {
    expect(toNoteListQuery(selection(), "", "updated")).toEqual({
      options: { scope: "personal", sort: "updated", direction: "desc" },
      familyId: undefined,
    });
  });

  it("maps a family owner to the family scope and header id", () => {
    expect(toNoteListQuery(selection({ owner: "family-1" }), "", "title")).toEqual({
      options: { scope: "family", sort: "title", direction: "asc" },
      familyId: "family-1",
    });
  });

  it("filters the pinned and archived views", () => {
    expect(toNoteListQuery(selection({ folder: "pinned" }), "", "created")?.options).toMatchObject({
      pinned: "true",
    });
    expect(
      toNoteListQuery(selection({ folder: "archived" }), "", "created")?.options,
    ).toMatchObject({ archived: "true" });
  });

  it("filters a folder by its id", () => {
    expect(
      toNoteListQuery(selection({ folder: "folder-9" }), "", "updated")?.options,
    ).toMatchObject({ folderId: "folder-9" });
  });

  it("adds the tag filter when tags are selected", () => {
    expect(
      toNoteListQuery(selection({ tags: ["recipes", "week"] }), "", "updated")?.options,
    ).toMatchObject({ tag: ["recipes", "week"] });
  });

  it("drops the sort and sends the trimmed text while filtering", () => {
    expect(toNoteListQuery(selection(), "  lasagne ", "title")?.options).toEqual({
      scope: "personal",
      q: "lasagne",
    });
  });

  it("returns no request for the Trash view", () => {
    expect(toNoteListQuery(selection({ folder: "trash" }), "", "updated")).toBeNull();
  });
});
