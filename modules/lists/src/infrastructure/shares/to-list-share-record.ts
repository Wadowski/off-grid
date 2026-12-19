// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listShareAccessSchema } from "@offgrid/contracts";
import type { ListShareFullRow, ListShareRecord } from "../../types.js";

export const toListShareRecord = (
  row: ListShareFullRow,
  sharedWithDisplayName: string,
): ListShareRecord => ({
  listId: row.listId,
  ownerUserId: row.userId,
  ownerFamilyId: row.familyId,
  sharedWithUserId: row.sharedWithUserId,
  sharedWithDisplayName,
  accessType: listShareAccessSchema.parse(row.accessType),
  sharedByUserId: row.sharedByUserId,
  version: row.version,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});
