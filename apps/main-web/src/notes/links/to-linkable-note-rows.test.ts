// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { NoteListItem } from "../types.js";
import { toLinkableNoteRows } from "./to-linkable-note-rows.js";

const note = (id: string, title: string, ownerFamilyId: string | null) =>
  ({ id, title, ownerFamilyId }) as unknown as NoteListItem;

describe("toLinkableNoteRows", () => {
  it("maps each note to a row with its title and whether it is personal or family", () => {
    const rows = toLinkableNoteRows(
      [note("n1", "Packing", null), note("n2", "Groceries", "family-1")],
      new Set(),
    );

    expect(rows).toEqual([
      { id: "n1", title: "Packing", ownerKind: "personal", linked: false },
      { id: "n2", title: "Groceries", ownerKind: "family", linked: false },
    ]);
  });

  it("marks a note that is already linked", () => {
    const rows = toLinkableNoteRows([note("n1", "Packing", null)], new Set(["n1"]));

    expect(rows[0]?.linked).toBe(true);
  });

  it("returns no rows for no notes", () => {
    expect(toLinkableNoteRows([], new Set())).toEqual([]);
  });
});
