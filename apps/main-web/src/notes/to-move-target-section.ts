// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER } from "./constants.js";
import { disableTreeFolder } from "./disable-tree-folder.js";
import { toFolderTreeNodes } from "./to-folder-tree-nodes.js";
import type { MoveTarget, MoveTargetSection, NoteFolder, NoteOwner } from "./types.js";

export const toMoveTargetSection = (
  owner: NoteOwner,
  familyName: string | null,
  source: MoveTarget,
  folders: readonly NoteFolder[],
): MoveTargetSection => {
  const isCurrentOwner = source.owner === owner;
  const currentFolderId = isCurrentOwner ? source.folderId : null;
  return {
    owner,
    familyName: owner === PERSONAL_OWNER ? null : familyName,
    isCurrentOwner,
    noFolderDisabled: isCurrentOwner && source.folderId === null,
    nodes: disableTreeFolder(toFolderTreeNodes(folders), currentFolderId),
  };
};
