// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemRecord } from "../../types.js";

export const toListItem = (item: ListItemRecord) => ({
  id: item.id,
  listId: item.listId,
  ownerUserId: item.ownerUserId,
  ownerFamilyId: item.ownerFamilyId,
  listType: item.listType,
  text: item.text,
  status: item.status,
  checked: item.checked,
  assigneeUserId: item.assigneeUserId,
  mentions: item.mentions,
  version: item.version,
  deletedAt: item.deletedAt === null ? null : item.deletedAt.toISOString(),
  createdAt: item.createdAt.toISOString(),
  updatedAt: item.updatedAt.toISOString(),
});
