// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { familyMemberRemovedV1 } from "@offgrid/contracts";
import { withListsFormerMemberCleanupContext, type ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { deleteFormerMemberFamilyShares } from "../../infrastructure/shares/delete-former-member-family-shares.js";

export const removeSharesOfFormerMember = async (
  db: ModuleDatabase,
  event: EventOf<typeof familyMemberRemovedV1>,
): Promise<void> => {
  if (event.familyId === null) {
    throw new Error("family member event without a family");
  }
  const familyId = event.familyId;
  const leftUserId = event.payload.userId;
  await db.$transaction(async (tx) => {
    await withListsFormerMemberCleanupContext(tx);
    await deleteFormerMemberFamilyShares(tx, familyId, leftUserId);
  });
};
