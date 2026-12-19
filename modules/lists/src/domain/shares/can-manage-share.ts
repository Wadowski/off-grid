// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListShareManagementCase } from "../../types.js";

export const canManageShare = (share: ListShareManagementCase): boolean => {
  if (share.actorUserId === share.sharedByUserId) {
    return true;
  }
  if (share.owner.ownerUserId === share.actorUserId) {
    return true;
  }
  if (share.owner.ownerFamilyId !== null && share.isFamilyAdmin) {
    return true;
  }
  return share.removal && share.actorUserId === share.sharedWithUserId;
};
