// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableNoteRemoval } from "../../types.js";

export const markLinkableNoteRemoved = async (
  tx: ModuleTransaction,
  removal: LinkableNoteRemoval,
): Promise<void> => {
  await tx.relationsLinkableNote.updateMany({
    where: { noteId: removal.noteId },
    data: { deletedAt: removal.deletedAt, sourceVersion: removal.sourceVersion },
  });
};
