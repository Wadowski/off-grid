// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { SourceLinkRecord } from "./source-link-types.js";
import { toSourceLinkRecord } from "./to-source-link-record.js";

export const findSourceLinkOfEvent = async (
  tx: ModuleTransaction,
  eventId: string,
): Promise<SourceLinkRecord | null> => {
  const row = await tx.calendarSourceLink.findFirst({ where: { eventId } });
  return row === null ? null : toSourceLinkRecord(row);
};
