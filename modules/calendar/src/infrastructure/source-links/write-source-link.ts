// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SourceLinkRecord } from "./source-link-types.js";

export const writeSourceLink = async (
  tx: ModuleTransaction,
  link: SourceLinkRecord,
): Promise<void> => {
  const data = {
    eventId: link.eventId,
    calendarId: link.calendarId,
    title: link.title,
    startsAt: link.startsAt,
    endsAt: link.endsAt,
    sourceVersion: link.sourceVersion,
    timeOverridden: link.timeOverridden,
    plannedDate: link.plannedDate === null ? null : new Date(`${link.plannedDate}T00:00:00Z`),
    updatedAt: new Date(),
  };
  await tx.calendarSourceLink.upsert({
    where: {
      sourceType_sourceId_subKey_userId: {
        sourceType: link.sourceType,
        sourceId: link.sourceId,
        subKey: link.subKey,
        userId: link.userId,
      },
    },
    create: {
      ...data,
      sourceType: link.sourceType,
      sourceId: link.sourceId,
      subKey: link.subKey,
      userId: link.userId,
    },
    update: data,
  });
};

export const deleteSourceLinks = async (
  tx: ModuleTransaction,
  links: readonly SourceLinkRecord[],
): Promise<void> => {
  for (const link of links) {
    await tx.calendarSourceLink.delete({
      where: {
        sourceType_sourceId_subKey_userId: {
          sourceType: link.sourceType,
          sourceId: link.sourceId,
          subKey: link.subKey,
          userId: link.userId,
        },
      },
    });
  }
};
