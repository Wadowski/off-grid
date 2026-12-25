// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
} from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { familyMemberRoleChangeOf } from "./family-member-role-change-of.js";
import type { FamilyMemberRoleEvent } from "./types.js";

const familyId = "7f9c24e8-3b1a-4d5e-9a6b-1c2d3e4f5a6b";
const userId = "5b2f6a8e-1c3d-4e5f-8a9b-0c1d2e3f4a5b";

const eventOf = (type: string, role?: "admin" | "member", family: string | null = familyId) =>
  ({
    type,
    familyId: family,
    sourceVersion: 3,
    payload: { userId, ...(role === undefined ? {} : { role }) },
  }) as unknown as FamilyMemberRoleEvent;

describe("familyMemberRoleChangeOf", () => {
  it("takes the role and version from a joined event", () => {
    expect(familyMemberRoleChangeOf(eventOf(familyMemberAddedV1.name, "admin"))).toEqual({
      familyId,
      userId,
      isAdmin: true,
      sourceVersion: 3,
    });
  });

  it("changes only the flag for an updated event", () => {
    expect(familyMemberRoleChangeOf(eventOf(familyMemberUpdatedV1.name, "member"))).toEqual({
      familyId,
      userId,
      isAdmin: false,
      sourceVersion: null,
    });
  });

  it("removes the admin flag when a member is removed", () => {
    expect(familyMemberRoleChangeOf(eventOf(familyMemberRemovedV1.name))).toEqual({
      familyId,
      userId,
      isAdmin: false,
      sourceVersion: 3,
    });
  });

  it("refuses an event without a family", () => {
    expect(() =>
      familyMemberRoleChangeOf(eventOf(familyMemberAddedV1.name, "member", null)),
    ).toThrow();
  });
});
