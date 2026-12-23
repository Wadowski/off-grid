// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleTransaction } from "@offgrid/db";
import type { ContentTicketInsertInput } from "../../types.js";

export const insertContentTicket = async (
  tx: ModuleTransaction,
  input: ContentTicketInsertInput,
): Promise<void> => {
  await tx.filesContentTicket.create({
    data: {
      contentTicketId: randomUUID(),
      ticketHash: input.ticketHash,
      userId: input.userId,
      fileId: input.fileId,
      versionId: input.versionId,
      disposition: input.disposition,
      singleUse: input.singleUse,
      expiresAt: input.expiresAt,
      genericName: input.genericName,
    },
  });
};
