// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFilesContentTicketContext, type ModuleDatabase } from "@offgrid/db";
import { hashContentTicket } from "../../domain/content-tickets/hash-content-ticket.js";
import { findRedeemableContentTicket } from "../../infrastructure/content-tickets/find-redeemable-content-ticket.js";
import { markContentTicketUsed } from "../../infrastructure/content-tickets/mark-content-ticket-used.js";
import type { RedeemContentTicketOutcome } from "../../types.js";

export const redeemContentTicket = (
  db: ModuleDatabase,
  ticket: string,
  now: Date,
): Promise<RedeemContentTicketOutcome> =>
  db.$transaction(async (tx) => {
    const ticketHash = hashContentTicket(ticket);
    await withFilesContentTicketContext(tx, ticketHash);
    const row = await findRedeemableContentTicket(tx, ticketHash, now);
    if (row === null) {
      return { outcome: "not-found" };
    }
    if (row.singleUse && !(await markContentTicketUsed(tx, ticketHash, now))) {
      return { outcome: "not-found" };
    }
    return {
      outcome: "found",
      value: {
        userId: row.userId,
        fileId: row.fileId,
        versionId: row.versionId,
        disposition: row.disposition,
        genericName: row.genericName,
      },
    };
  });
