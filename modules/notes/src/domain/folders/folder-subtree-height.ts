// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRow } from "../../types.js";

export const folderSubtreeHeight = (
  folders: readonly NoteFolderRow[],
  folderId: string,
): number => {
  const childIds = folders
    .filter((folder) => folder.parentId === folderId)
    .map((folder) => folder.folderId);
  if (childIds.length === 0) {
    return 0;
  }
  return 1 + Math.max(...childIds.map((childId) => folderSubtreeHeight(folders, childId)));
};
