// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findUserDirectorySourceVersion = async (
  tx: ModuleTransaction,
  userId: string,
): Promise<number | null> => {
  const row = await tx.foodUserDirectory.findUnique({
    where: { userId },
    select: { sourceVersion: true },
  });
  return row === null ? null : row.sourceVersion;
};
