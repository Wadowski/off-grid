// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SourceAudienceRecord } from "../../types.js";

export const findSourceAudiencesOfMember = async (
  tx: ModuleTransaction,
  familyId: string,
  userId: string,
): Promise<SourceAudienceRecord[]> =>
  tx.calendarSourceAudience.findMany({
    where: { familyId, userIds: { has: userId } },
    orderBy: [{ sourceType: "asc" }, { sourceId: "asc" }],
    select: {
      sourceType: true,
      sourceId: true,
      familyId: true,
      userIds: true,
      sourceVersion: true,
      isRemoved: true,
    },
  });
