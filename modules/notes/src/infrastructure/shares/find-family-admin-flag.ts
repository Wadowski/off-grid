// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findFamilyAdminFlag = async (
  tx: ModuleTransaction,
  familyId: string,
  userId: string,
): Promise<boolean> => {
  const row = await tx.notesFamilyMemberRole.findUnique({
    where: { familyId_userId: { familyId, userId } },
    select: { isAdmin: true },
  });
  return row?.isAdmin === true;
};
