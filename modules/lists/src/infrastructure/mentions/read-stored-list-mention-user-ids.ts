// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const readStoredListMentionUserIds = async (
  tx: ModuleTransaction,
  listId: string,
): Promise<string[]> =>
  (
    await tx.listsListMention.findMany({
      where: { listId },
      select: { mentionedUserId: true },
    })
  ).map((row) => row.mentionedUserId);
