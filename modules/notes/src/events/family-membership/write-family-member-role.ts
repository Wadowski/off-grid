// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const writeFamilyMemberRole = async (
  tx: ModuleTransaction,
  familyId: string,
  userId: string,
  isAdmin: boolean,
  sourceVersion: number,
): Promise<void> => {
  await tx.notesFamilyMemberRole.upsert({
    where: { familyId_userId: { familyId, userId } },
    create: { familyId, userId, isAdmin, sourceVersion },
    update: { isAdmin, sourceVersion },
  });
};
