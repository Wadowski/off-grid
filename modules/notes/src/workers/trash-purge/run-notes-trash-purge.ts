// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { purgeExpiredTrashedNotes } from "../../application/notes/purge-expired-trashed-notes.js";
import { DAY_MS } from "../../constants.js";

export const runNotesTrashPurge = async (
  db: ModuleDatabase,
  now: Date,
  retentionDays: number,
  logger: Logger,
): Promise<void> => {
  try {
    const counts = await purgeExpiredTrashedNotes(
      db,
      new Date(now.getTime() - retentionDays * DAY_MS),
      logger,
    );
    logger.info("notes trash purge finished", { ...counts });
    if (counts.failedCount > 0 || counts.skippedCount > 0) {
      logger.warn("notes trash purge skipped or failed some notes", { ...counts });
    }
  } catch (error) {
    logger.error("notes trash purge failed", {
      error: error instanceof Error ? error.name : "unknown",
    });
  }
};
