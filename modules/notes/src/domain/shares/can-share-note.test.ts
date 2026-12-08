// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { canShareNote } from "./can-share-note.js";

describe("canShareNote", () => {
  const personal = { ownerUserId: "anna", ownerFamilyId: null };
  const family = { ownerUserId: null, ownerFamilyId: "family" };

  it("lets the owner of a personal note share it", () => {
    expect(canShareNote(personal, "anna", false)).toBe(true);
  });

  it("lets a current family member share a family note", () => {
    expect(canShareNote(family, "ben", true)).toBe(true);
  });

  it("never lets a person who only holds a share, or a stranger, share the note", () => {
    expect(canShareNote(personal, "ben", false)).toBe(false);
    expect(canShareNote(family, "cara", false)).toBe(false);
  });
});
