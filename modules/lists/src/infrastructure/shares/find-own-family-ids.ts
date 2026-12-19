// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findOwnFamilyIds = async (
  tx: ModuleTransaction,
  userId: string,
): Promise<string[]> => {
  const rows = await tx.listsFamilyMembership.findMany({
    where: { userId, isMember: true },
    select: { familyId: true },
  });
  return rows.map((row) => row.familyId);
};
