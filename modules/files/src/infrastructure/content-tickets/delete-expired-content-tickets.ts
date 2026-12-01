// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteExpiredContentTickets = async (
  tx: ModuleTransaction,
  now: Date,
): Promise<number> => {
  const { count } = await tx.filesContentTicket.deleteMany({
    where: { expiresAt: { lt: now } },
  });
  return count;
};
