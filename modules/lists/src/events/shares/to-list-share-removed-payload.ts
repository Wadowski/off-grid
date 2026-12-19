// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListShareRemoval } from "../../types.js";

export const toListShareRemovedPayload = (removal: ListShareRemoval) => ({
  listId: removal.listId,
  ownerUserId: removal.ownerUserId,
  ownerFamilyId: removal.ownerFamilyId,
  sharedWithUserId: removal.sharedWithUserId,
  removedByUserId: removal.removedByUserId,
  reason: removal.reason,
});
