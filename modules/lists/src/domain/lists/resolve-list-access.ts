// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { buildSharedResource, highestAccess } from "@offgrid/access-control";
import type { AccessGroup, AccessType, GrantableAccess } from "@offgrid/access-control";
import type { ListOwner } from "../../types.js";
import { listOwnerGroup } from "./list-owner-group.js";

const subjectGroupsOf = (
  owner: ListOwner,
  userId: string,
  isFamilyMember: boolean,
): AccessGroup[] => {
  const groups: AccessGroup[] = [{ id: userId, kind: "user" }];
  if (owner.ownerFamilyId !== null && isFamilyMember) {
    groups.push({ id: owner.ownerFamilyId, kind: "family" });
  }
  return groups;
};

export const resolveListAccess = (
  owner: ListOwner,
  userId: string,
  isFamilyMember: boolean,
  shareAccess: GrantableAccess | null,
): AccessType | null => {
  const subject = { userId, groups: subjectGroupsOf(owner, userId, isFamilyMember) };
  const shares = shareAccess === null ? [] : [{ sharedWithUserId: userId, access: shareAccess }];
  const resource = buildSharedResource(listOwnerGroup(owner), shares);
  return highestAccess(subject, resource) ?? null;
};
