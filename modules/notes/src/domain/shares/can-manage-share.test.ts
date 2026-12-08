// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { ShareManagementCase } from "../../types.js";
import { canManageShare } from "./can-manage-share.js";

const personalCase: ShareManagementCase = {
  owner: { ownerUserId: "anna", ownerFamilyId: null },
  actorUserId: "anna",
  sharedByUserId: "anna",
  sharedWithUserId: "ben",
  isFamilyAdmin: false,
  removal: false,
};

const familyCase: ShareManagementCase = {
  ...personalCase,
  owner: { ownerUserId: null, ownerFamilyId: "family" },
  actorUserId: "dora",
  sharedByUserId: "cara",
};

describe("canManageShare", () => {
  it("lets the person who made the share change it", () => {
    expect(canManageShare({ ...familyCase, actorUserId: "cara" })).toBe(true);
  });

  it("lets the owner of a personal note manage every share", () => {
    expect(canManageShare(personalCase)).toBe(true);
  });

  it("lets a family admin manage shares of a family note", () => {
    expect(canManageShare({ ...familyCase, isFamilyAdmin: true })).toBe(true);
  });

  it("refuses a plain family member who did not make the share", () => {
    expect(canManageShare(familyCase)).toBe(false);
  });

  it("lets a sharee remove their own share but not change it", () => {
    const sharee = { ...familyCase, actorUserId: "ben" };

    expect(canManageShare({ ...sharee, removal: true })).toBe(true);
    expect(canManageShare(sharee)).toBe(false);
  });

  it("refuses a sharee who removes the share of someone else", () => {
    expect(canManageShare({ ...familyCase, actorUserId: "eve", removal: true })).toBe(false);
  });
});
