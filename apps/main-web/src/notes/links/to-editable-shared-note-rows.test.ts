// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { SharedNotesGroup } from "../types.js";
import { toEditableSharedNoteRows } from "./to-editable-shared-note-rows.js";

const shared = (id: string, title: string, accessType: "view" | "edit") =>
  ({ id, title, accessType }) as unknown as SharedNotesGroup["notes"][number];

const group = (
  sharedByUserId: string,
  sharedByDisplayName: string,
  notes: SharedNotesGroup["notes"],
) => ({ sharedByUserId, sharedByDisplayName, notes }) as unknown as SharedNotesGroup;

const groups = [
  group("user-anna", "Anna", [
    shared("n1", "Packing list", "edit"),
    shared("n2", "Private diary", "view"),
  ]),
  group("user-ben", "Ben", [shared("n3", "Garden plan", "view")]),
];

describe("toEditableSharedNoteRows", () => {
  it("keeps only the notes shared with edit access, grouped by the sharer", () => {
    const rows = toEditableSharedNoteRows(groups, "", new Set());

    expect(rows).toEqual([
      {
        sharedByUserId: "user-anna",
        sharedByDisplayName: "Anna",
        rows: [{ id: "n1", title: "Packing list", linked: false }],
      },
    ]);
  });

  it("matches the search text against the title, ignoring case and spaces around it", () => {
    const rows = toEditableSharedNoteRows(
      [
        group("user-anna", "Anna", [
          shared("n1", "Packing list", "edit"),
          shared("n4", "Shopping", "edit"),
        ]),
      ],
      "  PACK ",
      new Set(),
    );

    expect(rows[0]?.rows.map((row) => row.id)).toEqual(["n1"]);
  });

  it("marks a note that is already linked", () => {
    const rows = toEditableSharedNoteRows(groups, "", new Set(["n1"]));

    expect(rows[0]?.rows[0]?.linked).toBe(true);
  });

  it("drops a sharer whose notes all fall outside the search or the edit access", () => {
    expect(toEditableSharedNoteRows(groups, "garden", new Set())).toEqual([]);
  });
});
