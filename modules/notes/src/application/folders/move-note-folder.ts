// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { folderOwner } from "../../domain/folders/folder-owner.js";
import { isVisibleFolder } from "../../domain/folders/is-visible-folder.js";
import { toFolderIndex } from "../../domain/folders/to-folder-index.js";
import { isSameOwner } from "../../domain/notes/is-same-owner.js";
import { ownerForScope } from "../../domain/notes/owner-for-scope.js";
import { findFolderRow } from "../../infrastructure/folders/find-folder-row.js";
import { loadOwnerFolderRows } from "../../infrastructure/folders/load-owner-folder-rows.js";
import type {
  MoveNoteFolderInput,
  NoteFolderMoveValue,
  NoteFolderOutcome,
  NotesActor,
} from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { moveNoteFolderAcrossOwners } from "./move-note-folder-across-owners.js";
import { moveNoteFolderWithinOwner } from "./move-note-folder-within-owner.js";

export const moveNoteFolder = (
  db: ModuleDatabase,
  actor: NotesActor,
  folderId: string,
  input: MoveNoteFolderInput,
): Promise<NoteFolderOutcome<NoteFolderMoveValue>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteFolderOutcome<NoteFolderMoveValue>> => {
    const source = await findFolderRow(tx, folderId);
    if (source === null || source.deletedAt !== null) {
      return { outcome: "not-found" };
    }
    const sourceOwner = folderOwner(source);
    const sourceRows = await loadOwnerFolderRows(tx, sourceOwner);
    const sourceFolders = toFolderIndex(sourceRows);
    if (!isVisibleFolder(sourceFolders, folderId)) {
      return { outcome: "not-found" };
    }
    const target = input.scope === undefined ? sourceOwner : ownerForScope(input.scope, actor);
    if (target === null) {
      return { outcome: "no-family" };
    }
    if (isSameOwner(target, sourceOwner)) {
      if (input.parentId !== null && !sourceFolders.has(input.parentId)) {
        return { outcome: "not-found" };
      }
      return moveNoteFolderWithinOwner(
        tx,
        source,
        sourceOwner,
        sourceFolders,
        sourceRows,
        input.parentId,
      );
    }
    const targetFolders = toFolderIndex(await loadOwnerFolderRows(tx, target));
    if (input.parentId !== null && !targetFolders.has(input.parentId)) {
      return { outcome: "not-found" };
    }
    return moveNoteFolderAcrossOwners(
      tx,
      actor,
      source,
      sourceRows,
      target,
      targetFolders,
      input.parentId,
    );
  });
