// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import { classifySourceVersion } from "@offgrid/event-bus";
import type { FamilyMemberRoleChange } from "../../types.js";
import { findFamilyMemberRoleSourceVersion } from "./find-family-member-role-source-version.js";
import { updateFamilyMemberRoleFlag } from "./update-family-member-role-flag.js";
import { writeFamilyMemberRole } from "./write-family-member-role.js";

export const applyFamilyMemberRoleChange = async (
  tx: ModuleTransaction,
  change: FamilyMemberRoleChange,
): Promise<void> => {
  await withFamilyContext(tx, change.familyId);
  if (change.sourceVersion === null) {
    await updateFamilyMemberRoleFlag(tx, change.familyId, change.userId, change.isAdmin);
    return;
  }
  const stored = await findFamilyMemberRoleSourceVersion(tx, change.familyId, change.userId);
  const outcome = classifySourceVersion(stored, change.sourceVersion);
  if (outcome === "duplicate" || outcome === "stale") {
    return;
  }
  if (outcome === "gap" && stored !== null) {
    throw new Error("family member change arrived before an earlier change");
  }
  await writeFamilyMemberRole(
    tx,
    change.familyId,
    change.userId,
    outcome === "apply" && change.isAdmin,
    change.sourceVersion,
  );
};
