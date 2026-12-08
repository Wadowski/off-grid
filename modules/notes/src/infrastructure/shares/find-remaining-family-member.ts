// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findRemainingFamilyMember = async (
  tx: ModuleTransaction,
  familyId: string,
  leftUserId: string,
): Promise<string | null> => {
  const membership = await tx.notesFamilyMembership.findFirst({
    where: { familyId, isMember: true, userId: { not: leftUserId } },
    orderBy: { userId: "asc" },
    select: { userId: true },
  });
  return membership?.userId ?? null;
};
