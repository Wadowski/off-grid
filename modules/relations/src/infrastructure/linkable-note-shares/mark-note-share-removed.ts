// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteShareRemoval } from "../../types.js";

export const markNoteShareRemoved = async (
  tx: ModuleTransaction,
  removal: NoteShareRemoval,
): Promise<void> => {
  await tx.relationsLinkableNoteShare.updateMany({
    where: { noteId: removal.noteId, sharedWithUserId: removal.sharedWithUserId },
    data: { isRemoved: true, sourceVersion: removal.sourceVersion },
  });
};
