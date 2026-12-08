// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findShareRowsForNotes } from "../../infrastructure/notes/find-share-rows-for-notes.js";
import { findTagRowsForNotes } from "../../infrastructure/notes/find-tag-rows-for-notes.js";
import { toNoteListItemRecord } from "../../infrastructure/notes/to-note-list-item-record.js";
import type { NoteListItemRecord, NoteRow } from "../../types.js";

export const toNoteListItems = async (
  tx: ModuleTransaction,
  rows: NoteRow[],
  userId: string,
): Promise<NoteListItemRecord[]> => {
  const noteIds = rows.map((row) => row.noteId);
  const tagRows = await findTagRowsForNotes(tx, noteIds);
  const shareRows = await findShareRowsForNotes(tx, noteIds);
  return rows.map((row) =>
    toNoteListItemRecord(
      row,
      tagRows.filter((tagRow) => tagRow.noteId === row.noteId).map((tagRow) => tagRow.tag),
      shareRows.filter((shareRow) => shareRow.noteId === row.noteId),
      userId,
    ),
  );
};
