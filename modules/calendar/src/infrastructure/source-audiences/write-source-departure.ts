// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SourceMemberChange } from "../../types.js";

export const writeSourceDeparture = async (
  tx: ModuleTransaction,
  { familyId, userId, sourceVersion, isDeparted }: SourceMemberChange,
): Promise<boolean> => {
  const data = { sourceVersion, isDeparted, updatedAt: new Date() };
  const updated = await tx.calendarSourceDeparture.updateMany({
    where: { familyId, userId, sourceVersion: { lt: sourceVersion } },
    data,
  });
  if (updated.count > 0) {
    return true;
  }
  const created = await tx.calendarSourceDeparture.createMany({
    data: [{ ...data, familyId, userId }],
    skipDuplicates: true,
  });
  return created.count > 0;
};
