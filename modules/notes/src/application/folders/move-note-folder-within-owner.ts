// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { folderAncestorIds } from "../../domain/folders/folder-ancestor-ids.js";
import { folderDepth } from "../../domain/folders/folder-depth.js";
import { folderSubtreeHeight } from "../../domain/folders/folder-subtree-height.js";
import { isSelfOrDescendantTarget } from "../../domain/folders/is-self-or-descendant-target.js";
import { isVisibleFolder } from "../../domain/folders/is-visible-folder.js";
import { isWithinDepthLimit } from "../../domain/folders/is-within-depth-limit.js";
import { publishNoteFolderUpdated } from "../../events/folders/publish-note-folder-updated.js";
import { countLiveNotesByFolder } from "../../infrastructure/folders/count-live-notes-by-folder.js";
import { findSiblingNameTaken } from "../../infrastructure/folders/find-sibling-name-taken.js";
import { toNoteFolderRecord } from "../../infrastructure/folders/to-note-folder-record.js";
import { updateFolderRow } from "../../infrastructure/folders/update-folder-row.js";
import type {
  NoteFolderMoveValue,
  NoteFolderOutcome,
  NoteFolderRow,
  NoteOwner,
} from "../../types.js";

export const moveNoteFolderWithinOwner = async (
  tx: ModuleTransaction,
  folder: NoteFolderRow,
  owner: NoteOwner,
  folders: ReadonlyMap<string, NoteFolderRow>,
  allRows: readonly NoteFolderRow[],
  parentId: string | null,
): Promise<NoteFolderOutcome<NoteFolderMoveValue>> => {
  if (parentId !== null && !isVisibleFolder(folders, parentId)) {
    return { outcome: "invalid-move" };
  }
  const parentChain = parentId === null ? [] : [parentId, ...folderAncestorIds(folders, parentId)];
  if (isSelfOrDescendantTarget(folder.folderId, parentChain)) {
    return { outcome: "invalid-move" };
  }
  const parentDepth = parentId === null ? 0 : folderDepth(folders, parentId);
  const deepestLevel = parentDepth + 1 + folderSubtreeHeight(allRows, folder.folderId);
  if (!isWithinDepthLimit(deepestLevel)) {
    return { outcome: "too-deep" };
  }
  if (await findSiblingNameTaken(tx, owner, parentId, folder.name, folder.folderId)) {
    return { outcome: "name-taken" };
  }
  const row = await updateFolderRow(tx, folder.folderId, { parentId });
  await publishNoteFolderUpdated(tx, row);
  const counts = await countLiveNotesByFolder(tx, [folder.folderId]);
  return {
    outcome: "found",
    value: {
      folder: toNoteFolderRecord(row, counts.get(folder.folderId) ?? 0),
      crossOwnerNotice: false,
    },
  };
};
