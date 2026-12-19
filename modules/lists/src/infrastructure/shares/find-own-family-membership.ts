// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findOwnFamilyMembership = async (
  tx: ModuleTransaction,
  familyId: string,
  userId: string,
): Promise<boolean> =>
  (await tx.listsFamilyMembership.findFirst({
    where: { familyId, userId, isMember: true },
    select: { familyId: true },
  })) !== null;
