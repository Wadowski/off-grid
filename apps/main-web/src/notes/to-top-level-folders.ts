// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteFolder } from "./types.js";

export const toTopLevelFolders = (folders: readonly NoteFolder[]): readonly NoteFolder[] => {
  const ids = new Set(folders.map((folder) => folder.id));
  return folders.filter((folder) => folder.parentId === null || !ids.has(folder.parentId));
};
