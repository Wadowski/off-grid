// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFilesContentTicketPruneContext, type ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { deleteExpiredContentTickets } from "../../infrastructure/content-tickets/delete-expired-content-tickets.js";

export const runContentTicketPrune = async (
  db: ModuleDatabase,
  now: Date,
  logger: Logger,
): Promise<void> => {
  try {
    const deletedCount = await db.$transaction(async (tx) => {
      await withFilesContentTicketPruneContext(tx);
      return deleteExpiredContentTickets(tx, now);
    });
    logger.info("files content ticket prune finished", { deletedCount });
  } catch (error) {
    logger.error("files content ticket prune failed", {
      error: error instanceof Error ? error.name : "unknown",
    });
  }
};
