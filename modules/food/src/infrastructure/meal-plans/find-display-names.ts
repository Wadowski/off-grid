// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase, ModuleTransaction } from "@offgrid/db";

export const findDisplayNames = async (
  db: ModuleDatabase | ModuleTransaction,
  userIds: readonly string[],
): Promise<Map<string, string>> => {
  const rows = await db.foodUserDirectory.findMany({
    where: { userId: { in: [...userIds] } },
    select: { userId: true, displayName: true },
  });
  return new Map(rows.map((row) => [row.userId, row.displayName]));
};
