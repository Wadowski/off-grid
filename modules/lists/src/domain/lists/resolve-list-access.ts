// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { buildSharedResource, highestAccess } from "@offgrid/access-control";
import type { AccessType, GrantableAccess } from "@offgrid/access-control";
import type { ListOwner } from "../../types.js";
import { listOwnerGroup } from "./list-owner-group.js";
import { subjectGroupsOf } from "./subject-groups-of.js";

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
