// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withNotesTrashPurgeContext, type ModuleDatabase } from "@offgrid/db";
import { findRemainingFamilyMember } from "../../infrastructure/shares/find-remaining-family-member.js";
import type { NotesActor } from "../../types.js";

export const resolveSharerLeftActor = async (
  db: ModuleDatabase,
  familyId: string,
  leftUserId: string,
): Promise<NotesActor | null> => {
  const userId = await db.$transaction(async (tx) => {
    await withNotesTrashPurgeContext(tx);
    return findRemainingFamilyMember(tx, familyId, leftUserId);
  });
  return userId === null ? null : { userId, familyId };
};
