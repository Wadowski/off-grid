// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteFormerMemberFamilyShares = async (
  tx: ModuleTransaction,
  familyId: string,
  sharedByUserId: string,
): Promise<void> => {
  await tx.listsListAccess.deleteMany({ where: { familyId, sharedByUserId } });
};
