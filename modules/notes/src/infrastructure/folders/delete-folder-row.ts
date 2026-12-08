// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const deleteFolderRow = async (tx: ModuleTransaction, folderId: string): Promise<void> => {
  await tx.notesFolder.delete({ where: { folderId } });
};
