// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { UserTimeZoneChange } from "../../types.js";

export const writeUserTimeZone = async (
  tx: ModuleTransaction,
  change: UserTimeZoneChange,
): Promise<void> => {
  const { userId, timeZone, sourceVersion } = change;
  await tx.foodUserTimeZone.upsert({
    where: { userId },
    create: { userId, timeZone, sourceVersion },
    update: { timeZone, sourceVersion },
  });
};
