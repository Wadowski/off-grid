// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findEventIds = async (
  tx: ModuleTransaction,
  eventIds: readonly string[],
): Promise<string[]> => {
  const rows = await tx.calendarEvent.findMany({
    where: { eventId: { in: [...eventIds] } },
    select: { eventId: true },
  });
  return rows.map((row) => row.eventId);
};
