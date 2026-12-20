// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteItemMentions = async (
  tx: ModuleTransaction,
  itemId: string,
  mentionedUserIds: readonly string[],
): Promise<void> => {
  if (mentionedUserIds.length === 0) {
    return;
  }
  await tx.listsItemMention.deleteMany({
    where: { itemId, mentionedUserId: { in: [...mentionedUserIds] } },
  });
};
