// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessType } from "@offgrid/access-control";
import { listShareAccessSchema } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import { resolveListAccess } from "../../domain/lists/resolve-list-access.js";
import { findOwnFamilyMembership } from "../../infrastructure/shares/find-own-family-membership.js";
import { findListShareRow } from "../../infrastructure/shares/find-list-share-row.js";
import type { ListRow } from "../../types.js";

export const loadListAccess = async (
  tx: ModuleTransaction,
  list: ListRow,
  userId: string,
): Promise<AccessType | null> => {
  const isFamilyMember =
    list.familyId !== null && (await findOwnFamilyMembership(tx, list.familyId, userId));
  const share = await findListShareRow(tx, list.listId, userId);
  return resolveListAccess(
    { ownerUserId: list.userId, ownerFamilyId: list.familyId },
    userId,
    isFamilyMember,
    share === null ? null : listShareAccessSchema.parse(share.accessType),
  );
};
