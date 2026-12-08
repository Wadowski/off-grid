// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const countLiveNotesByFolder = async (
  tx: ModuleTransaction,
  folderIds: readonly string[],
): Promise<Map<string, number>> => {
  const groups = await tx.notesNote.groupBy({
    by: ["folderId"],
    where: { folderId: { in: [...folderIds] }, deletedAt: null, archived: false },
    _count: { _all: true },
  });
  const counts = new Map<string, number>();
  for (const group of groups) {
    if (group.folderId !== null) {
      counts.set(group.folderId, group._count._all);
    }
  }
  return counts;
};
