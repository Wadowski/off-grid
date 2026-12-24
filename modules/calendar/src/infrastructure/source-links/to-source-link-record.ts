// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SourceLinkRow } from "../../types.js";
import type { SourceLinkRecord } from "./source-link-types.js";

export const toSourceLinkRecord = (row: SourceLinkRow): SourceLinkRecord => ({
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
  plannedDate: row.plannedDate?.toISOString().slice(0, 10) ?? null,
});
