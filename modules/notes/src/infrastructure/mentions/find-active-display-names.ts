// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findActiveDisplayNames = (
  tx: ModuleTransaction,
  userIds: readonly string[],
): Promise<{ userId: string; displayName: string }[]> =>
  tx.notesUserDirectory.findMany({
    where: { userId: { in: [...userIds] }, active: true },
    select: { userId: true, displayName: true },
  });
