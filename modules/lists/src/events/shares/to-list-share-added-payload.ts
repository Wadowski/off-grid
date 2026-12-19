// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListShareRecord } from "../../types.js";

export const toListShareAddedPayload = (share: ListShareRecord) => ({
  listId: share.listId,
  ownerUserId: share.ownerUserId,
  ownerFamilyId: share.ownerFamilyId,
  sharedWithUserId: share.sharedWithUserId,
  sharedByUserId: share.sharedByUserId,
  accessType: share.accessType,
});
