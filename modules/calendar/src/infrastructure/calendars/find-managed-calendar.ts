// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findManagedCalendarId = async (
  tx: ModuleTransaction,
  userId: string,
  managedByModule: string,
): Promise<string | null> => {
  const row = await tx.calendar.findFirst({
    where: { userId, managedByModule },
    select: { calendarId: true },
  });
  return row?.calendarId ?? null;
};
