// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import type { ExpiredNotePurgeOutcome, NoteRow } from "../../types.js";
import { purgeNote } from "./purge-note.js";
import { resolvePurgeActor } from "./resolve-purge-actor.js";

export const purgeOneExpiredNote = async (
  db: ModuleDatabase,
  note: NoteRow,
  cutoff: Date,
  logger: Logger,
): Promise<ExpiredNotePurgeOutcome> => {
  try {
    const actor = await resolvePurgeActor(db, note);
    if (actor === null) {
      return "skipped";
    }
    const outcome = await purgeNote(db, actor, note.noteId, cutoff);
    return outcome.outcome === "purged" ? "purged" : "skipped";
  } catch (error) {
    logger.error("notes trash purge failed for one note", {
      error: error instanceof Error ? error.name : "unknown",
    });
    return "failed";
  }
};
