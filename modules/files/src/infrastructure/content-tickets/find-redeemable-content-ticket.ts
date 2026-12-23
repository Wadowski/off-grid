// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ContentTicketRecord } from "../../types.js";

export const findRedeemableContentTicket = async (
  tx: ModuleTransaction,
  ticketHash: string,
  now: Date,
): Promise<ContentTicketRecord | null> => {
  const row = await tx.filesContentTicket.findFirst({
    where: { ticketHash, usedAt: null, expiresAt: { gt: now } },
  });
  return row === null
    ? null
    : {
        userId: row.userId,
        fileId: row.fileId,
        versionId: row.versionId,
        disposition: row.disposition === "inline" ? "inline" : "attachment",
        singleUse: row.singleUse,
        genericName: row.genericName,
      };
};
