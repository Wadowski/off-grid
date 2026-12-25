// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";

export const findFamilyMemberIds = async (
  db: ModuleDatabase | ModuleTransaction,
  familyId: string,
): Promise<string[]> => {
  const rows = await db.foodFamilyMembership.findMany({
    where: { familyId, isMember: true },
    orderBy: { userId: "asc" },
    select: { userId: true },
  });
  return rows.map((row) => row.userId);
};
