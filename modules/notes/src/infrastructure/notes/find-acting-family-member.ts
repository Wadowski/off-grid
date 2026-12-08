// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findActingFamilyMember = async (
  tx: ModuleTransaction,
  familyId: string,
): Promise<string | null> => {
  const membership = await tx.notesFamilyMembership.findFirst({
    where: { familyId, isMember: true },
    orderBy: { userId: "asc" },
    select: { userId: true },
  });
  return membership?.userId ?? null;
};
