// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableNoteUpsert } from "../../types.js";

export const upsertLinkableNote = async (
  tx: ModuleTransaction,
  change: LinkableNoteUpsert,
): Promise<void> => {
  const fields = {
    title: change.title,
    folderId: change.folderId,
    deletedAt: change.deletedAt,
    sourceVersion: change.sourceVersion,
  };
  await tx.relationsLinkableNote.upsert({
    where: { noteId: change.noteId },
    create: {
      noteId: change.noteId,
      familyId: change.owner.familyId,
      userId: change.owner.userId,
      ...fields,
    },
    update: fields,
  });
};
