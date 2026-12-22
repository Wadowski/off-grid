// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const readStoredItemMentionUserIds = async (
  tx: ModuleTransaction,
  itemId: string,
): Promise<string[]> =>
  (
    await tx.listsItemMention.findMany({
      where: { itemId },
      select: { mentionedUserId: true },
    })
  ).map((row) => row.mentionedUserId);
