// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toOwnerTrashItems } from "./to-owner-trash-items.js";
import type { NoteListItem } from "./types.js";

const trashed = (id: string, ownerFamilyId: string | null): NoteListItem =>
  ({ id, ownerFamilyId }) as NoteListItem;

const items = [trashed("a", null), trashed("b", "family-1"), trashed("c", "family-2")];

describe("toOwnerTrashItems", () => {
  it("keeps only the personal notes for the personal owner", () => {
    expect(toOwnerTrashItems(items, "personal").map((item) => item.id)).toEqual(["a"]);
  });

  it("keeps only the notes of the family for a family owner", () => {
    expect(toOwnerTrashItems(items, "family-2").map((item) => item.id)).toEqual(["c"]);
  });

  it("returns nothing when the owner has no trashed notes", () => {
    expect(toOwnerTrashItems(items, "family-9")).toEqual([]);
  });
});
