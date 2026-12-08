// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolderRow } from "../../types.js";

export const collectFolderSubtree = (
  folders: readonly NoteFolderRow[],
  folderId: string,
): NoteFolderRow[] => {
  const root = folders.find((folder) => folder.folderId === folderId);
  if (root === undefined) {
    return [];
  }
  const children = folders.filter((folder) => folder.parentId === folderId);
  return [root, ...children.flatMap((child) => collectFolderSubtree(folders, child.folderId))];
};
