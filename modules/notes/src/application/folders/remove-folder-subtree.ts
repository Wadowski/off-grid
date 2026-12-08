// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { resolveNoteAccess } from "../../domain/notes/resolve-note-access.js";
import { publishNoteFolderRemoved } from "../../events/folders/publish-note-folder-removed.js";
import { publishNoteRemoved } from "../../events/notes/publish-note-removed.js";
import { deleteFolderRow } from "../../infrastructure/folders/delete-folder-row.js";
import { deleteNoteRow } from "../../infrastructure/notes/delete-note-row.js";
import { toNoteRecord } from "../../infrastructure/notes/to-note-record.js";
import type { NoteFolderRow, NoteOwner, NoteRow, NotesActor } from "../../types.js";

export const removeFolderSubtree = async (
  tx: ModuleTransaction,
  actor: NotesActor,
  subtree: readonly NoteFolderRow[],
  notes: readonly NoteRow[],
  owner: NoteOwner,
): Promise<void> => {
  for (const note of notes) {
    const record = toNoteRecord(note, [], resolveNoteAccess(owner, actor.userId, null));
    await publishNoteRemoved(tx, record);
    await deleteNoteRow(tx, note.noteId);
  }
  for (const folder of [...subtree].reverse()) {
    await publishNoteFolderRemoved(tx, folder);
    await deleteFolderRow(tx, folder.folderId);
  }
};
