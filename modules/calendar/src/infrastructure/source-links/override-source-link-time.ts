// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { EventSlot } from "../../types.js";
import type { SourceLinkKey } from "./source-link-types.js";

export const overrideSourceLinkTime = async (
  tx: ModuleTransaction,
  { sourceType, sourceId, subKey, userId }: SourceLinkKey,
  { startsAt, endsAt }: EventSlot,
): Promise<void> => {
  await tx.calendarSourceLink.update({
    where: { sourceType_sourceId_subKey_userId: { sourceType, sourceId, subKey, userId } },
    data: { startsAt, endsAt, timeOverridden: true, updatedAt: new Date() },
  });
};
