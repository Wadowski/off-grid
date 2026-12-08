// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { isVisibleFolder } from "../../domain/folders/is-visible-folder.js";
import { toFolderIndex } from "../../domain/folders/to-folder-index.js";
import { findSiblingNameTaken } from "../../infrastructure/folders/find-sibling-name-taken.js";
import { countLiveNotesByFolder } from "../../infrastructure/folders/count-live-notes-by-folder.js";
import { findFolderRow } from "../../infrastructure/folders/find-folder-row.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import { toNoteFolderRecord } from "../../infrastructure/folders/to-note-folder-record.js";
import { updateFolderRow } from "../../infrastructure/folders/update-folder-row.js";
import type { NoteFolderOutcome, NoteFolderRecord, NotesActor } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";

export const renameNoteFolder = (
  db: ModuleDatabase,
  actor: NotesActor,
  folderId: string,
  name: string,
): Promise<NoteFolderOutcome<NoteFolderRecord>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteFolderOutcome<NoteFolderRecord>> => {
    const target = await findFolderRow(tx, folderId);
    if (target === null) {
      return { outcome: "not-found" };
    }
    const owner = folderOwner(target);
    const folders = toFolderIndex(await loadOwnerFolderRows(tx, owner));
    if (!isVisibleFolder(folders, folderId)) {
      return { outcome: "not-found" };
    }
    if (await findSiblingNameTaken(tx, owner, target.parentId, name, folderId)) {
      return { outcome: "name-taken" };
    }
    const row = await updateFolderRow(tx, folderId, { name });
    const counts = await countLiveNotesByFolder(tx, [folderId]);
    return { outcome: "found", value: toNoteFolderRecord(row, counts.get(folderId) ?? 0) };
  });
