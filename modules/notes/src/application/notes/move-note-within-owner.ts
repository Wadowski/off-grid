// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { publishNoteUpdated } from "../../events/notes/publish-note-updated.js";
import { toNoteRecord } from "../../infrastructure/notes/to-note-record.js";
import { updateNoteFolder } from "../../infrastructure/notes/update-note-folder.js";
import type { NoteFolderOutcome, NoteMoveValue, NoteRecord } from "../../types.js";
import { folderBelongsToOwner } from "./folder-belongs-to-owner.js";

export const moveNoteWithinOwner = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  folderId: string | null,
): Promise<NoteFolderOutcome<NoteMoveValue>> => {
  if (folderId !== null && !(await folderBelongsToOwner(tx, folderId, note))) {
    return { outcome: "not-found" };
  }
  const row = await updateNoteFolder(tx, note.id, folderId);
  const moved = toNoteRecord(row, note.tags, note.access);
  await publishNoteUpdated(tx, moved);
  return { outcome: "found", value: { note: moved, crossOwnerNotice: false } };
};
