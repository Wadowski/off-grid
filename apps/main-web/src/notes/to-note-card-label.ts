// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../types.js";
import type { NoteFolder, NoteListItem } from "./types.js";

export const toNoteCardLabel = (
  item: NoteListItem,
  folders: readonly NoteFolder[],
  families: readonly FamilySummary[],
): string | null => {
  const folderName = folders.find((folder) => folder.id === item.folderId)?.name;
  if (folderName !== undefined) {
    return folderName;
  }
  if (item.ownerFamilyId === null) {
    return null;
  }
  return families.find((family) => family.id === item.ownerFamilyId)?.name ?? "";
};
