// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteOwner } from "../../types.js";

export const replaceNoteTags = async (
  tx: ModuleTransaction,
  noteId: string,
  owner: NoteOwner,
  tags: readonly string[],
): Promise<void> => {
  await tx.notesNoteTag.deleteMany({ where: { noteId } });
  if (tags.length === 0) {
    return;
  }
  await tx.notesNoteTag.createMany({
    data: tags.map((tag) => ({
      noteId,
      tag,
      userId: owner.ownerUserId,
      familyId: owner.ownerFamilyId,
    })),
  });
};
