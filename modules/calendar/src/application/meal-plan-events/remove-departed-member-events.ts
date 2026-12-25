// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleTransaction } from "@offgrid/db";
import { deleteEvents } from "../../infrastructure/calendar-events/delete-events.js";
import { findSourceAudiencesOfMember } from "../../infrastructure/source-audiences/find-source-audiences-of-member.js";
import { writeSourceAudience } from "../../infrastructure/source-audiences/write-source-audience.js";
import {
  deleteSourceLinks,
  findSourceLinksOfSource,
  lockSourceLinks,
} from "../../infrastructure/source-links/index.js";
import type { SourceMemberChange } from "../../types.js";

export const removeDepartedMemberEvents = async (
  tx: ModuleTransaction,
  { familyId, userId, occurredAt }: SourceMemberChange,
): Promise<void> => {
  const audiences = await findSourceAudiencesOfMember(tx, familyId, userId);
  await withUserContext(tx, userId);
  for (const audience of audiences) {
    await writeSourceAudience(tx, {
      ...audience,
      userIds: audience.userIds.filter((memberId) => memberId !== userId),
    });
    const source = { sourceType: audience.sourceType, sourceId: audience.sourceId, userId };
    await lockSourceLinks(tx, source);
    const links = await findSourceLinksOfSource(tx, source);
    const upcoming = links.filter((link) => link.startsAt > occurredAt);
    await deleteEvents(
      tx,
      upcoming.map((link) => link.eventId),
    );
    await deleteSourceLinks(tx, upcoming);
  }
};
