// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const readShareUserIds = async (tx: ModuleTransaction, noteId: string): Promise<string[]> =>
  (
    await tx.notesNoteShare.findMany({
      where: { noteId },
      select: { sharedWithUserId: true },
    })
  ).map((row) => row.sharedWithUserId);
