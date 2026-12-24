// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { UserNameChange } from "@offgrid/user-projection";

export const writeUserDirectoryEntry = async (
  tx: ModuleTransaction,
  change: UserNameChange,
): Promise<void> => {
  const { userId, displayName, sourceVersion } = change;
  await tx.foodUserDirectory.upsert({
    where: { userId },
    create: { userId, displayName, sourceVersion },
    update: { displayName, sourceVersion },
  });
};
