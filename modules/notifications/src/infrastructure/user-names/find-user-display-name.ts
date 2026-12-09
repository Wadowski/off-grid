// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findUserDisplayName = async (
  tx: ModuleTransaction,
  userId: string,
): Promise<string | null> => {
  const row = await tx.notificationsUserName.findUnique({
    where: { userId },
    select: { displayName: true },
  });
  return row === null ? null : row.displayName;
};
