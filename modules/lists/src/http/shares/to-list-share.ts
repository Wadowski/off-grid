// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ListShareRecord } from "../../types.js";

export const toListShare = (share: ListShareRecord) => ({
  listId: share.listId,
  sharedWithUserId: share.sharedWithUserId,
  sharedWithDisplayName: share.sharedWithDisplayName,
  accessType: share.accessType,
  sharedByUserId: share.sharedByUserId,
  createdAt: share.createdAt.toISOString(),
  updatedAt: share.updatedAt.toISOString(),
});
