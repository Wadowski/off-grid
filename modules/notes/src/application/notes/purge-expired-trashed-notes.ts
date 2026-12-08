// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { NOTES_TRASH_PURGE_PAGE_SIZE } from "../../constants.js";
import type { NoteTrashCursor, NotesTrashPurgeCounts } from "../../types.js";
import { countPurgeOutcome } from "./count-purge-outcome.js";
import { purgeOneExpiredNote } from "./purge-one-expired-note.js";
import { readExpiredTrashedNotePage } from "./read-expired-trashed-note-page.js";
import { toNoteTrashCursor } from "./to-note-trash-cursor.js";

export const purgeExpiredTrashedNotes = async (
  db: ModuleDatabase,
  cutoff: Date,
  logger: Logger,
): Promise<NotesTrashPurgeCounts> => {
  let counts: NotesTrashPurgeCounts = { purgedCount: 0, skippedCount: 0, failedCount: 0 };
  let after: NoteTrashCursor | null = null;
  for (;;) {
    const page = await readExpiredTrashedNotePage(db, cutoff, after, NOTES_TRASH_PURGE_PAGE_SIZE);
    for (const note of page) {
      counts = countPurgeOutcome(counts, await purgeOneExpiredNote(db, note, cutoff, logger));
    }
    const lastNote = page.at(-1);
    if (page.length < NOTES_TRASH_PURGE_PAGE_SIZE || lastNote?.deletedAt == null) {
      return counts;
    }
    after = toNoteTrashCursor(lastNote.deletedAt, lastNote.noteId);
  }
};
