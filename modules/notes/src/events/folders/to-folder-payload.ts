// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRow } from "../../types.js";

export const toFolderPayload = (folder: NoteFolderRow) => ({
  folderId: folder.folderId,
  ownerUserId: folder.userId,
  ownerFamilyId: folder.familyId,
  parentFolderId: folder.parentId,
  version: folder.version,
});
