// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListRow } from "../../types.js";

export const insertListMentions = async (
  tx: ModuleTransaction,
  list: ListRow,
  mentionedUserIds: readonly string[],
): Promise<void> => {
  if (mentionedUserIds.length === 0) {
    return;
  }
  await tx.listsListMention.createMany({
    data: mentionedUserIds.map((mentionedUserId) => ({
      listId: list.listId,
      mentionedUserId,
      userId: list.userId,
      familyId: list.familyId,
    })),
  });
};
