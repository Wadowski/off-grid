// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteRecord } from "../../types.js";
import { loadNoteRecord } from "./load-note-record.js";

export const loadVisibleNote = async (
  tx: ModuleTransaction,
  noteId: string,
  userId: string,
): Promise<NoteRecord | null> => {
  const note = await loadNoteRecord(tx, noteId, userId);
  return note === null || note.deletedAt !== null ? null : note;
};
