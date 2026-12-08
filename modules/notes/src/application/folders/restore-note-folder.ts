// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { publishNoteFolderUpdated } from "../../events/folders/publish-note-folder-updated.js";
import { countLiveNotesByFolder } from "../../infrastructure/folders/count-live-notes-by-folder.js";
import { findFolderRow } from "../../infrastructure/folders/find-folder-row.js";
import { findSiblingNameTaken } from "../../infrastructure/folders/find-sibling-name-taken.js";
import { toNoteFolderRecord } from "../../infrastructure/folders/to-note-folder-record.js";
import { updateFolderRow } from "../../infrastructure/folders/update-folder-row.js";
import type { NoteFolderOutcome, NoteFolderRecord, NotesActor } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";

export const restoreNoteFolder = (
  db: ModuleDatabase,
  actor: NotesActor,
  folderId: string,
): Promise<NoteFolderOutcome<NoteFolderRecord>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteFolderOutcome<NoteFolderRecord>> => {
    const target = await findFolderRow(tx, folderId);
    if (target === null) {
      return { outcome: "not-found" };
    }
    if (target.deletedAt === null) {
      return { outcome: "not-trashed" };
    }
    if (
      await findSiblingNameTaken(tx, folderOwner(target), target.parentId, target.name, folderId)
    ) {
      return { outcome: "name-taken" };
    }
    const row = await updateFolderRow(tx, folderId, { deletedAt: null });
    await publishNoteFolderUpdated(tx, row);
    const counts = await countLiveNotesByFolder(tx, [folderId]);
    return { outcome: "found", value: toNoteFolderRecord(row, counts.get(folderId) ?? 0) };
  });
