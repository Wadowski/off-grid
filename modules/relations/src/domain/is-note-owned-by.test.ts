// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isNoteOwnedBy } from "./is-note-owned-by.js";

const familyNote = {
  noteId: "n",
  familyId: "f",
  userId: null,
  title: "",
  folderId: null,
  deletedAt: null,
};
const personalNote = { ...familyNote, familyId: null, userId: "u" };

describe("isNoteOwnedBy", () => {
  it("owns a family note for a caller acting in that family", () => {
    expect(isNoteOwnedBy(familyNote, { userId: "x", familyId: "f" })).toBe(true);
  });

  it("does not own a family note for a caller acting as a user", () => {
    expect(isNoteOwnedBy(familyNote, { userId: "u", familyId: null })).toBe(false);
  });

  it("owns a personal note for its user only", () => {
    expect(isNoteOwnedBy(personalNote, { userId: "u", familyId: null })).toBe(true);
    expect(isNoteOwnedBy(personalNote, { userId: "v", familyId: null })).toBe(false);
  });
});
