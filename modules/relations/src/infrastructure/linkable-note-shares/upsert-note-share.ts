// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteShareUpsert } from "../../types.js";

export const upsertNoteShare = async (
  tx: ModuleTransaction,
  change: NoteShareUpsert,
): Promise<void> => {
  const fields = {
    accessType: change.accessType,
    isRemoved: false,
    sourceVersion: change.sourceVersion,
  };
  await tx.relationsLinkableNoteShare.upsert({
    where: {
      noteId_sharedWithUserId: { noteId: change.noteId, sharedWithUserId: change.sharedWithUserId },
    },
    create: {
      noteId: change.noteId,
      sharedWithUserId: change.sharedWithUserId,
      familyId: change.owner.familyId,
      userId: change.owner.userId,
      ...fields,
    },
    update: fields,
  });
};
