// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteShareRow = async (
  tx: ModuleTransaction,
  noteId: string,
  sharedWithUserId: string,
): Promise<boolean> => {
  const { count } = await tx.notesNoteShare.deleteMany({ where: { noteId, sharedWithUserId } });
  return count === 1;
};
