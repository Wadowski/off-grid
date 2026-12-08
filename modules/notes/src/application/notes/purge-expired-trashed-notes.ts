// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { NOTES_TRASH_PURGE_PAGE_SIZE } from "../../constants.js";
import type { NoteRow, NoteTrashCursor, NotesTrashPurgeCounts } from "../../types.js";
import { purgeNote } from "./purge-note.js";
import { readExpiredTrashedNotePage } from "./read-expired-trashed-note-page.js";
import { resolvePurgeActor } from "./resolve-purge-actor.js";

export const purgeExpiredTrashedNotes = async (
  db: ModuleDatabase,
  cutoff: Date,
  logger: Logger,
): Promise<NotesTrashPurgeCounts> => {
  const counts = { purgedCount: 0, skippedCount: 0, failedCount: 0 };
  let after: NoteTrashCursor | null = null;
  for (;;) {
    const page = await readExpiredTrashedNotePage(db, cutoff, after, NOTES_TRASH_PURGE_PAGE_SIZE);
    for (const note of page) {
      await purgeOne(db, note, counts, logger);
    }
    const lastNote = page.at(-1);
    if (page.length < NOTES_TRASH_PURGE_PAGE_SIZE || lastNote?.deletedAt == null) {
      return counts;
    }
    after = { deletedAt: lastNote.deletedAt.toISOString(), noteId: lastNote.noteId };
  }
};

const purgeOne = async (
  db: ModuleDatabase,
  note: NoteRow,
  counts: { purgedCount: number; skippedCount: number; failedCount: number },
  logger: Logger,
): Promise<void> => {
  try {
    const actor = await resolvePurgeActor(db, note);
    if (actor === null) {
      counts.skippedCount += 1;
      return;
    }
    const outcome = await purgeNote(db, actor, note.noteId);
    if (outcome.outcome === "purged") {
      counts.purgedCount += 1;
    } else {
      counts.skippedCount += 1;
    }
  } catch (error) {
    counts.failedCount += 1;
    logger.error("notes trash purge failed for one note", {
      error: error instanceof Error ? error.name : "unknown",
    });
  }
};
