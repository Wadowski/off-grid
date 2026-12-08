// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { collectFolderSubtree } from "../../domain/folders/collect-folder-subtree.js";
import { folderDepth } from "../../domain/folders/folder-depth.js";
import { folderSubtreeHeight } from "../../domain/folders/folder-subtree-height.js";
import { isVisibleFolder } from "../../domain/folders/is-visible-folder.js";
import { isWithinDepthLimit } from "../../domain/folders/is-within-depth-limit.js";
import { isWithinEntryLimit } from "../../domain/folders/is-within-entry-limit.js";
import { countLiveNotesByFolder } from "../../infrastructure/folders/count-live-notes-by-folder.js";
import { findSiblingNameTaken } from "../../infrastructure/folders/find-sibling-name-taken.js";
import { toNoteFolderRecord } from "../../infrastructure/folders/to-note-folder-record.js";
import { findNoteRowsInFolders } from "../../infrastructure/folders/find-note-rows-in-folders.js";
import type {
  NoteFolderMoveValue,
  NoteFolderOutcome,
  NoteFolderRow,
  NoteOwner,
  NotesActor,
} from "../../types.js";
import { copyFolderSubtreeToOwner } from "./copy-folder-subtree-to-owner.js";
import { removeFolderSubtree } from "./remove-folder-subtree.js";

export const moveNoteFolderAcrossOwners = async (
  tx: ModuleTransaction,
  actor: NotesActor,
  folder: NoteFolderRow,
  sourceRows: readonly NoteFolderRow[],
  target: NoteOwner,
  targetFolders: ReadonlyMap<string, NoteFolderRow>,
  parentId: string | null,
): Promise<NoteFolderOutcome<NoteFolderMoveValue>> => {
  if (parentId !== null && !isVisibleFolder(targetFolders, parentId)) {
    return { outcome: "invalid-move" };
  }
  const subtree = collectFolderSubtree(sourceRows, folder.folderId);
  if (subtree.some((item) => item.deletedAt !== null)) {
    return { outcome: "invalid-move" };
  }
  const notes = await findNoteRowsInFolders(
    tx,
    subtree.map((item) => item.folderId),
  );
  if (notes.some((note) => note.deletedAt !== null)) {
    return { outcome: "invalid-move" };
  }
  if (!isWithinEntryLimit(subtree.length + notes.length)) {
    return { outcome: "invalid-move" };
  }
  const parentDepth = parentId === null ? 0 : folderDepth(targetFolders, parentId);
  if (!isWithinDepthLimit(parentDepth + 1 + folderSubtreeHeight(sourceRows, folder.folderId))) {
    return { outcome: "too-deep" };
  }
  if (await findSiblingNameTaken(tx, target, parentId, folder.name, null)) {
    return { outcome: "name-taken" };
  }
  const copies = await copyFolderSubtreeToOwner(tx, actor, subtree, notes, target, parentId);
  const sourceOwner: NoteOwner = { ownerUserId: folder.userId, ownerFamilyId: folder.familyId };
  await removeFolderSubtree(tx, actor, subtree, notes, sourceOwner);
  const root = copies.get(folder.folderId);
  if (root === undefined) {
    return { outcome: "not-found" };
  }
  const counts = await countLiveNotesByFolder(tx, [root.folderId]);
  return {
    outcome: "found",
    value: {
      folder: toNoteFolderRecord(root, counts.get(root.folderId) ?? 0),
      crossOwnerNotice: true,
    },
  };
};
