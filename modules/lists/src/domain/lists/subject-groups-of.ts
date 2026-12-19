// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessGroup } from "@offgrid/access-control";
import type { ListOwner } from "../../types.js";

export const subjectGroupsOf = (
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
