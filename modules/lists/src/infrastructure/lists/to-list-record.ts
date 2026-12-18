// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listTypeSchema } from "@offgrid/contracts";
import type { ListRecord, ListRow } from "../../types.js";

export const toListRecord = (row: ListRow): ListRecord => ({
  id: row.listId,
  ownerUserId: row.userId,
  ownerFamilyId: row.familyId,
  title: row.title,
  listType: listTypeSchema.parse(row.listType),
  archived: row.archived,
  deletedAt: row.deletedAt,
  version: row.version,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});
