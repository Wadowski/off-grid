// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import type { ListRow } from "../types.js";

// A personal list can be assigned to its owner only. A family list can be assigned to a family
// member. The list was found visible, so the caller is a member of its family, and the family
// context is set to that family before the membership is read.
export const isAssigneeAllowed = async (
  tx: ModuleTransaction,
  list: ListRow,
  userId: string,
): Promise<boolean> => {
  if (list.familyId === null) {
    return list.userId === userId;
  }
  await withFamilyContext(tx, list.familyId);
  const membership = await tx.listsFamilyMembership.findUnique({
    where: { familyId_userId: { familyId: list.familyId, userId } },
  });
  return membership?.isMember === true;
};
