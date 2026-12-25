// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SourceAudienceRecord } from "../../types.js";

export const writeSourceAudience = async (
  tx: ModuleTransaction,
  audience: SourceAudienceRecord,
): Promise<void> => {
  const { sourceType, sourceId, familyId } = audience;
  const data = {
    userIds: [...audience.userIds],
    sourceVersion: audience.sourceVersion,
    isRemoved: audience.isRemoved,
    updatedAt: new Date(),
  };
  await tx.calendarSourceAudience.upsert({
    where: { sourceType_sourceId: { sourceType, sourceId } },
    create: { ...data, sourceType, sourceId, familyId },
    update: data,
  });
};
