// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { resolveNoteAccess } from "../../domain/notes/resolve-note-access.js";
import { findNoteRowById } from "../../infrastructure/notes/find-note-row-by-id.js";
import { findNoteTags } from "../../infrastructure/notes/find-note-tags.js";
import { findShareAccess } from "../../infrastructure/notes/find-share-access.js";
import { toNoteRecord } from "../../infrastructure/notes/to-note-record.js";
import type { NoteRecord } from "../../types.js";

export const loadNoteRecord = async (
  tx: ModuleTransaction,
  noteId: string,
  userId: string,
): Promise<NoteRecord | null> => {
  const row = await findNoteRowById(tx, noteId);
  if (row === null) {
    return null;
  }
  const tags = await findNoteTags(tx, noteId);
  const shareAccess = row.userId === userId ? null : await findShareAccess(tx, noteId, userId);
  const access = resolveNoteAccess(
    { ownerUserId: row.userId, ownerFamilyId: row.familyId },
    userId,
    shareAccess,
  );
  return toNoteRecord(row, tags, access);
};
