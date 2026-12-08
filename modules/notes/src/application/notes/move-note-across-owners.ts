// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { publishNoteRemoved } from "../../events/notes/publish-note-removed.js";
import { deleteNoteRow } from "../../infrastructure/notes/delete-note-row.js";
import type {
  NoteFolderOutcome,
  NoteMoveValue,
  NoteOwner,
  NoteRecord,
  NotesActor,
} from "../../types.js";
import { folderBelongsToOwner } from "./folder-belongs-to-owner.js";
import { copyNoteToOwner } from "./copy-note-to-owner.js";

export const moveNoteAcrossOwners = async (
  tx: ModuleTransaction,
  actor: NotesActor,
  note: NoteRecord,
  target: NoteOwner,
  folderId: string | null,
): Promise<NoteFolderOutcome<NoteMoveValue>> => {
  if (folderId !== null && !(await folderBelongsToOwner(tx, folderId, target))) {
    return { outcome: "not-found" };
  }
  const copy = await copyNoteToOwner(tx, actor, note, target, folderId);
  await deleteNoteRow(tx, note.id);
  await publishNoteRemoved(tx, note);
  return { outcome: "found", value: { note: copy, crossOwnerNotice: true } };
};
