// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListItemRow } from "../../types.js";

export const insertItemMentions = async (
  tx: ModuleTransaction,
  item: ListItemRow,
  mentionedUserIds: readonly string[],
): Promise<void> => {
  if (mentionedUserIds.length === 0) {
    return;
  }
  await tx.listsItemMention.createMany({
    data: mentionedUserIds.map((mentionedUserId) => ({
      itemId: item.itemId,
      mentionedUserId,
      userId: item.userId,
      familyId: item.familyId,
    })),
  });
};
