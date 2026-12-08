// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const readStoredMentionedUserIds = async (
  tx: ModuleTransaction,
  noteId: string,
): Promise<string[]> =>
  (
    await tx.notesNoteMention.findMany({
      where: { noteId },
      select: { mentionedUserId: true },
    })
  ).map((row) => row.mentionedUserId);
