// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { countNotes } from "./count-notes.js";
import { countTrashedNotes } from "./count-trashed-notes.js";
import { listNoteFolders } from "./list-note-folders.js";
import type { NoteOwnerScope, OwnerCollections } from "./types.js";

export const loadOwnerCollections = async (
  ownerScope: NoteOwnerScope,
  includeTrash: boolean,
): Promise<Omit<OwnerCollections, "status">> => {
  const [folderList, all, pinned, archived, todo, trashCount] = await Promise.all([
    listNoteFolders(ownerScope),
    countNotes(ownerScope),
    countNotes(ownerScope, { pinned: "true" }),
    countNotes(ownerScope, { archived: "true" }),
    countNotes(ownerScope, { hasOpenTodos: "true" }),
    includeTrash ? countTrashedNotes() : Promise.resolve(0),
  ]);
  return {
    folders: folderList.items,
    counts: { all, pinned, archived, todo },
    trashCount,
  };
};
