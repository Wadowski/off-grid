// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { canOrganizeNote } from "./can-organize-note.js";

describe("canOrganizeNote", () => {
  const personalOwner = { ownerUserId: "anna", ownerFamilyId: null };
  const familyOwner = { ownerUserId: null, ownerFamilyId: "family" };

  it("lets the owner of a personal note organize it", () => {
    expect(canOrganizeNote(personalOwner, "anna", false)).toBe(true);
  });

  it("refuses a personal note to anyone else", () => {
    expect(canOrganizeNote(personalOwner, "ben", true)).toBe(false);
  });

  it("lets a current member of the owning family organize a family note", () => {
    expect(canOrganizeNote(familyOwner, "ben", true)).toBe(true);
  });

  it("refuses a family note to a person who is not a member", () => {
    expect(canOrganizeNote(familyOwner, "cara", false)).toBe(false);
  });
});
