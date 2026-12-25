// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import { FamilyMemberChangeOutOfOrderError } from "./errors/family-member-change-out-of-order-error.js";
import type { FamilyMemberRoleChange, FamilyMemberRoleStore } from "./types.js";

export const applyFamilyMemberRoleChange = async (
  tx: ModuleTransaction,
  change: FamilyMemberRoleChange,
  store: FamilyMemberRoleStore,
): Promise<void> => {
  await withFamilyContext(tx, change.familyId);
  if (change.sourceVersion === null) {
    await store.updateFlag(tx, change.familyId, change.userId, change.isAdmin);
    return;
  }
  const stored = await store.findSourceVersion(tx, change.familyId, change.userId);
  const outcome = classifySourceVersion(stored, change.sourceVersion);
  if (outcome === "duplicate" || outcome === "stale") {
    return;
  }
  if (outcome === "gap" && stored !== null) {
    throw new FamilyMemberChangeOutOfOrderError();
  }
  await store.write(
    tx,
    change.familyId,
    change.userId,
    outcome === "apply" && change.isAdmin,
    change.sourceVersion,
  );
};
