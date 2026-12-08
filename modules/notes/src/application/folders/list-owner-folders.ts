// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { isHiddenByAncestor } from "../../domain/folders/is-hidden-by-ancestor.js";
import { toFolderIndex } from "../../domain/folders/to-folder-index.js";
import { countLiveNotesByFolder } from "../../infrastructure/folders/count-live-notes-by-folder.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { toNoteFolderRecord } from "../../infrastructure/folders/to-note-folder-record.js";
import type { NoteFolderRecord, NoteOwner } from "../../types.js";

export const listOwnerFolders = async (
  tx: ModuleTransaction,
  owner: NoteOwner,
  trashed: boolean,
): Promise<NoteFolderRecord[]> => {
  const rows = await loadOwnerFolderRows(tx, owner);
  const folders = toFolderIndex(rows);
  const listedRows = rows.filter(
    (row) => (row.deletedAt !== null) === trashed && !isHiddenByAncestor(folders, row.folderId),
  );
  const counts = await countLiveNotesByFolder(
    tx,
    listedRows.map((row) => row.folderId),
  );
  return listedRows.map((row) => toNoteFolderRecord(row, counts.get(row.folderId) ?? 0));
};
