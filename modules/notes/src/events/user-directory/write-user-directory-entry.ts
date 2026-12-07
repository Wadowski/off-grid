// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { UserDirectoryChange } from "../../types.js";

export const writeUserDirectoryEntry = async (
  tx: ModuleTransaction,
  change: UserDirectoryChange,
): Promise<void> => {
  await tx.notesUserDirectory.upsert({
    where: { userId: change.userId },
    create: {
      userId: change.userId,
      displayName: change.displayName,
      sourceVersion: change.sourceVersion,
    },
    update: { displayName: change.displayName, sourceVersion: change.sourceVersion },
  });
};
