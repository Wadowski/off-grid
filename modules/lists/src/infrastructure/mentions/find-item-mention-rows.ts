// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findItemMentionRows = async (
  tx: ModuleTransaction,
  itemIds: readonly string[],
): Promise<{ ownerId: string; mentionedUserId: string }[]> =>
  (
    await tx.listsItemMention.findMany({
      where: { itemId: { in: [...itemIds] } },
      select: { itemId: true, mentionedUserId: true },
    })
  ).map((row) => ({ ownerId: row.itemId, mentionedUserId: row.mentionedUserId }));
