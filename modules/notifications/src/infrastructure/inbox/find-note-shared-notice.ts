// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const findNoteSharedNotice = async (
  tx: ModuleTransaction,
  userId: string,
  noteId: string,
): Promise<boolean> =>
  (await tx.notificationItem.findFirst({
    where: { userId, type: "note-shared", data: { path: ["noteId"], equals: noteId } },
    select: { notificationId: true },
  })) !== null;
