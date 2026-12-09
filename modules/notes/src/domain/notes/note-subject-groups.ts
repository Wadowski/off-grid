// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessGroup, AccessType } from "@offgrid/access-control";
import type { NoteOwner } from "../../types.js";

export const noteSubjectGroups = (
  owner: NoteOwner,
  userId: string,
  shareAccess: AccessType | null,
): AccessGroup[] => {
  const userGroup: AccessGroup = { id: userId, kind: "user" };
  if (owner.ownerFamilyId === null || shareAccess !== null) {
    return [userGroup];
  }
  return [userGroup, { id: owner.ownerFamilyId, kind: "family" }];
};
