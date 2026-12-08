// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteOwner } from "../../types.js";

export const insertNoteMentions = async (
  tx: ModuleTransaction,
  noteId: string,
  owner: NoteOwner,
  mentionedUserIds: readonly string[],
): Promise<void> => {
  if (mentionedUserIds.length === 0) {
    return;
  }
  await tx.notesNoteMention.createMany({
    data: mentionedUserIds.map((mentionedUserId) => ({
      noteId,
      mentionedUserId,
      userId: owner.ownerUserId,
      familyId: owner.ownerFamilyId,
    })),
  });
};
