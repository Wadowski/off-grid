// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SourceLinkKey, SourceLinkRecord } from "./source-link-types.js";

export const findSourceLink = async (
  tx: ModuleTransaction,
  key: SourceLinkKey,
): Promise<SourceLinkRecord | null> => {
  const row = await tx.calendarSourceLink.findFirst({
    where: {
      sourceType: key.sourceType,
      sourceId: key.sourceId,
      subKey: key.subKey,
      userId: key.userId,
    },
  });
  if (row === null) {
    return null;
  }
  return {
    sourceType: row.sourceType,
    sourceId: row.sourceId,
    subKey: row.subKey,
    userId: row.userId,
    eventId: row.eventId,
    calendarId: row.calendarId,
    title: row.title,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    sourceVersion: row.sourceVersion,
    timeOverridden: row.timeOverridden,
  };
};

export const findSourceLinksOfSource = async (
  tx: ModuleTransaction,
  source: { readonly sourceType: string; readonly sourceId: string; readonly userId: string },
): Promise<SourceLinkRecord[]> => {
  const rows = await tx.calendarSourceLink.findMany({
    where: { sourceType: source.sourceType, sourceId: source.sourceId, userId: source.userId },
  });
  return rows.map((row) => ({
    sourceType: row.sourceType,
    sourceId: row.sourceId,
    subKey: row.subKey,
    userId: row.userId,
    eventId: row.eventId,
    calendarId: row.calendarId,
    title: row.title,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    sourceVersion: row.sourceVersion,
    timeOverridden: row.timeOverridden,
  }));
};

export const findSourceLinksOfUser = async (
  tx: ModuleTransaction,
  scope: { readonly sourceType: string; readonly userId: string },
): Promise<SourceLinkRecord[]> => {
  const rows = await tx.calendarSourceLink.findMany({
    where: { sourceType: scope.sourceType, userId: scope.userId },
  });
  return rows.map((row) => ({
    sourceType: row.sourceType,
    sourceId: row.sourceId,
    subKey: row.subKey,
    userId: row.userId,
    eventId: row.eventId,
    calendarId: row.calendarId,
    title: row.title,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    sourceVersion: row.sourceVersion,
    timeOverridden: row.timeOverridden,
  }));
};
