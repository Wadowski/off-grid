// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRecord, NoteFolderRow } from "../../types.js";

export const toNoteFolderRecord = (row: NoteFolderRow, noteCount: number): NoteFolderRecord => ({
  id: row.folderId,
  ownerUserId: row.userId,
  ownerFamilyId: row.familyId,
  parentId: row.parentId,
  name: row.name,
  noteCount,
  version: row.version,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  deletedAt: row.deletedAt,
});
