// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { userTimeZoneUpdatedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";

export const publishUserTimeZoneUpdated = (
  tx: ModuleTransaction,
  change: { readonly userId: string; readonly timeZone: string; readonly version: number },
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    userTimeZoneUpdatedV1,
    { familyId: null, userId: change.userId, sourceVersion: change.version },
    { userId: change.userId, timeZone: change.timeZone },
  );
