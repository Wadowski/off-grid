// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import { findListShareRow } from "../infrastructure/shares/find-list-share-row.js";
import type { ListRow } from "../types.js";

export const isAssigneeAllowed = async (
  tx: ModuleTransaction,
  list: ListRow,
  userId: string,
): Promise<boolean> => {
  if (list.userId === userId || (await findListShareRow(tx, list.listId, userId)) !== null) {
    return true;
  }
  if (list.familyId === null) {
    return false;
  }
  await withFamilyContext(tx, list.familyId);
  const membership = await tx.listsFamilyMembership.findUnique({
    where: { familyId_userId: { familyId: list.familyId, userId } },
  });
  return membership?.isMember === true;
};
