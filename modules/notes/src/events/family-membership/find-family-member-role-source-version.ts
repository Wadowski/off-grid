// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findFamilyMemberRoleSourceVersion = async (
  tx: ModuleTransaction,
  familyId: string,
  userId: string,
): Promise<number | null> => {
  const row = await tx.notesFamilyMemberRole.findUnique({
    where: { familyId_userId: { familyId, userId } },
    select: { sourceVersion: true },
  });
  return row === null ? null : row.sourceVersion;
};
