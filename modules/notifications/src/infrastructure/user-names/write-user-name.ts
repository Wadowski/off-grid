// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { UserNameChange } from "@offgrid/user-projection";

export const writeUserName = async (
  tx: ModuleTransaction,
  change: UserNameChange,
): Promise<void> => {
  await tx.notificationsUserName.upsert({
    where: { userId: change.userId },
    create: {
      userId: change.userId,
      displayName: change.displayName,
      sourceVersion: change.sourceVersion,
    },
    update: { displayName: change.displayName, sourceVersion: change.sourceVersion },
  });
};
