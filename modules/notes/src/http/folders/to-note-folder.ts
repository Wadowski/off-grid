// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRecord } from "../../types.js";

export const toNoteFolder = (folder: NoteFolderRecord) => ({
  id: folder.id,
  ownerUserId: folder.ownerUserId,
  ownerFamilyId: folder.ownerFamilyId,
  parentId: folder.parentId,
  name: folder.name,
  noteCount: folder.noteCount,
  createdAt: folder.createdAt.toISOString(),
  updatedAt: folder.updatedAt.toISOString(),
  deletedAt: folder.deletedAt === null ? null : folder.deletedAt.toISOString(),
});
