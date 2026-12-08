// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteNoteMentions = async (
  tx: ModuleTransaction,
  noteId: string,
  mentionedUserIds: readonly string[],
): Promise<void> => {
  if (mentionedUserIds.length === 0) {
    return;
  }
  await tx.notesNoteMention.deleteMany({
    where: { noteId, mentionedUserId: { in: [...mentionedUserIds] } },
  });
};
