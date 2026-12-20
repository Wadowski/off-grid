// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findListMentionRows = async (
  tx: ModuleTransaction,
  listIds: readonly string[],
): Promise<{ ownerId: string; mentionedUserId: string }[]> =>
  (
    await tx.listsListMention.findMany({
      where: { listId: { in: [...listIds] } },
      select: { listId: true, mentionedUserId: true },
    })
  ).map((row) => ({ ownerId: row.listId, mentionedUserId: row.mentionedUserId }));
