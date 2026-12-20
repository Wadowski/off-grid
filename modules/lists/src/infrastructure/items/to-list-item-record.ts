// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listTypeSchema } from "@offgrid/contracts";
import type { MentionCandidate } from "@offgrid/mentions";
import type { ListItemRecord, ListItemRow } from "../../types.js";

export const toListItemRecord = (
  row: ListItemRow,
  checked: boolean,
  mentions: readonly MentionCandidate[],
): ListItemRecord => ({
  id: row.itemId,
  listId: row.listId,
  ownerUserId: row.userId,
  ownerFamilyId: row.familyId,
  listType: listTypeSchema.parse(row.listType),
  text: row.text,
  status: row.status,
  checked,
  assigneeUserId: row.assigneeUserId,
  mentions,
  version: row.version,
  deletedAt: row.deletedAt,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});
