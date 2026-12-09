// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import { hasFamilyMembership } from "../../infrastructure/notes/has-family-membership.js";
import type { NoteRecord } from "../../types.js";

export const isMemberOfOwningFamily = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  targetUserId: string,
): Promise<boolean> => {
  if (note.ownerFamilyId === null) {
    return false;
  }
  await withFamilyContext(tx, note.ownerFamilyId);
  return hasFamilyMembership(tx, note.ownerFamilyId, targetUserId);
};
