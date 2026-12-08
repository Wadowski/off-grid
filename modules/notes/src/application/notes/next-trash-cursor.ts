// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { encodeNoteTrashCursor } from "../../domain/notes/encode-note-trash-cursor.js";
import type { NoteRow } from "../../types.js";
import { toNoteTrashCursor } from "./to-note-trash-cursor.js";

export const nextTrashCursor = (rows: NoteRow[], limit: number): string | null => {
  const lastRow = rows.at(limit - 1);
  if (rows.length <= limit || lastRow?.deletedAt === null || lastRow === undefined) {
    return null;
  }
  return encodeNoteTrashCursor(toNoteTrashCursor(lastRow.deletedAt, lastRow.noteId));
};
