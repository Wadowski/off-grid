// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const readFamilyMemberIds = async (
  tx: ModuleTransaction,
  familyId: string,
): Promise<string[]> =>
  (
    await tx.notesFamilyMembership.findMany({
      where: { familyId, isMember: true },
      select: { userId: true },
    })
  ).map((row) => row.userId);
