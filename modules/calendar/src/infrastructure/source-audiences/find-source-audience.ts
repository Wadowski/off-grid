// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SourceAudienceRecord, SourceKey } from "../../types.js";

export const findSourceAudience = async (
  tx: ModuleTransaction,
  { sourceType, sourceId }: SourceKey,
): Promise<SourceAudienceRecord | null> =>
  tx.calendarSourceAudience.findUnique({
    where: { sourceType_sourceId: { sourceType, sourceId } },
    select: {
      sourceType: true,
      sourceId: true,
      familyId: true,
      userIds: true,
      sourceVersion: true,
      isRemoved: true,
    },
  });
