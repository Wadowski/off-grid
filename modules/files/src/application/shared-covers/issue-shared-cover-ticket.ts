// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFilesSharedCoverContext, type ModuleDatabase } from "@offgrid/db";
import { findSharesOfFile } from "../../infrastructure/shared-covers/find-shares-of-file.js";
import type { IssueSharedCoverTicketOutcome } from "../../types.js";
import { issueContentTicket } from "../content-tickets/issue-content-ticket.js";

export const issueSharedCoverTicket = async (
  db: ModuleDatabase,
  fileId: string,
  now: Date,
): Promise<IssueSharedCoverTicketOutcome> => {
  const shares = await db.$transaction(async (tx) => {
    await withFilesSharedCoverContext(tx, fileId);
    return findSharesOfFile(tx, fileId);
  });
  for (const share of shares) {
    const outcome = await issueContentTicket(
      { db },
      share.userId,
      { fileId, versionId: share.versionId, disposition: "inline", genericName: true },
      now,
    );
    if (outcome.outcome === "found") {
      return outcome;
    }
  }
  return { outcome: "not-found" };
};
