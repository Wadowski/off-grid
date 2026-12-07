// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const markContentTicketUsed = async (
  tx: ModuleTransaction,
  ticketHash: string,
  now: Date,
): Promise<boolean> => {
  const { count } = await tx.filesContentTicket.updateMany({
    where: { ticketHash, usedAt: null },
    data: { usedAt: now },
  });
  return count === 1;
};
