// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { canManageShare } from "./can-manage-share.js";

const personalOwner = { ownerUserId: "owner", ownerFamilyId: null };
const familyOwner = { ownerUserId: null, ownerFamilyId: "family" };

const base = {
  owner: personalOwner,
  actorUserId: "stranger",
  sharedByUserId: "sharer",
  sharedWithUserId: "sharee",
  isFamilyAdmin: false,
  removal: false,
};

describe("canManageShare", () => {
  it("lets the person who made the share change or remove it", () => {
    expect(canManageShare({ ...base, actorUserId: "sharer" })).toBe(true);
  });

  it("lets the owner of a personal list change or remove any share", () => {
    expect(canManageShare({ ...base, actorUserId: "owner" })).toBe(true);
  });

  it("lets a family admin change or remove a share on a family list", () => {
    expect(
      canManageShare({ ...base, owner: familyOwner, actorUserId: "admin", isFamilyAdmin: true }),
    ).toBe(true);
  });

  it("does not let a plain family member change another member's share", () => {
    expect(canManageShare({ ...base, owner: familyOwner, actorUserId: "member" })).toBe(false);
  });

  it("lets a sharee remove their own share but not change it", () => {
    expect(canManageShare({ ...base, actorUserId: "sharee", removal: true })).toBe(true);
    expect(canManageShare({ ...base, actorUserId: "sharee", removal: false })).toBe(false);
  });
});
