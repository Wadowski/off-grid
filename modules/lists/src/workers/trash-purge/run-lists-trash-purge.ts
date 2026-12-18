// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DAY_MS } from "@offgrid/background-worker";
import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { purgeExpiredTrashedLists } from "../../application/purge-expired-trashed-lists.js";

export const runListsTrashPurge = async (
  db: ModuleDatabase,
  now: Date,
  retentionDays: number,
  logger: Logger,
): Promise<void> => {
  try {
    await purgeExpiredTrashedLists(db, new Date(now.getTime() - retentionDays * DAY_MS), logger);
  } catch (error) {
    logger.error("lists trash purge failed", {
      error: error instanceof Error ? error.name : "unknown",
    });
  }
};
