// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findDepartedMembers = async (
  tx: ModuleTransaction,
  familyId: string,
): Promise<string[]> => {
  const rows = await tx.calendarSourceDeparture.findMany({
    where: { familyId, isDeparted: true },
    select: { userId: true },
  });
  return rows.map((row) => row.userId);
};
