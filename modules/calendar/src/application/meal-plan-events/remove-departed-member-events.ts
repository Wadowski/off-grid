// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findSourceAudiencesOfMember } from "../../infrastructure/source-audiences/find-source-audiences-of-member.js";
import { writeSourceAudience } from "../../infrastructure/source-audiences/write-source-audience.js";
import type { SourceMemberChange } from "../../types.js";
import { removeSourceEvents } from "./remove-source-events.js";

export const removeDepartedMemberEvents = async (
  tx: ModuleTransaction,
  { familyId, userId, occurredAt }: SourceMemberChange,
): Promise<void> => {
  const audiences = await findSourceAudiencesOfMember(tx, familyId, userId);
  for (const audience of audiences) {
    await writeSourceAudience(tx, {
      ...audience,
      userIds: audience.userIds.filter((memberId) => memberId !== userId),
    });
    await removeSourceEvents(
      tx,
      { sourceType: audience.sourceType, sourceId: audience.sourceId, userId },
      (link) => link.startsAt > occurredAt,
    );
  }
};
