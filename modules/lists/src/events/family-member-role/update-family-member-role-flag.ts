// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const updateFamilyMemberRoleFlag = async (
  tx: ModuleTransaction,
  familyId: string,
  userId: string,
  isAdmin: boolean,
): Promise<void> => {
  await tx.listsFamilyMemberRole.updateMany({ where: { familyId, userId }, data: { isAdmin } });
};
