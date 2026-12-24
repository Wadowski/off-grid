// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { describe, expect, it } from "vitest";
import type { SharedListEntry } from "../../types.js";
import { groupSharedListsBySharer } from "./group-shared-lists-by-sharer.js";

const entry = (overrides: Partial<SharedListEntry>): SharedListEntry => ({
  sharedByUserId: "sharer-b",
  sharedByDisplayName: "Ben",
  listId: "list-1",
  title: "Groceries",
  mentions: [],
  listType: "shopping",
  archived: false,
  accessType: "view",
  version: 1,
  updatedAt: new Date("2026-01-02T00:00:00Z"),
  ...overrides,
});

describe("groupSharedListsBySharer", () => {
  it("groups lists by the person who shared them, newest first", () => {
    const groups = groupSharedListsBySharer([
      entry({ listId: "old", updatedAt: new Date("2026-01-01T00:00:00Z") }),
      entry({ listId: "new", updatedAt: new Date("2026-01-03T00:00:00Z") }),
      entry({ listId: "anna", sharedByUserId: "sharer-a", sharedByDisplayName: "Anna" }),
    ]);

    expect(groups.map((group) => group.sharedByDisplayName)).toEqual(["Anna", "Ben"]);
    expect(groups[1].lists.map((list) => list.id)).toEqual(["new", "old"]);
  });

  it("returns no groups for no shares", () => {
    expect(groupSharedListsBySharer([])).toEqual([]);
  });
});
