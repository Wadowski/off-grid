// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteListMentions = async (
  tx: ModuleTransaction,
  listId: string,
  mentionedUserIds: readonly string[],
): Promise<void> => {
  if (mentionedUserIds.length === 0) {
    return;
  }
  await tx.listsListMention.deleteMany({
    where: { listId, mentionedUserId: { in: [...mentionedUserIds] } },
  });
};
