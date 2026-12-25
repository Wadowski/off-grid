// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { userTimeZoneUpdatedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { applyUserTimeZoneChange } from "./apply-user-time-zone-change.js";

export const userTimeZoneHandler = async (
  db: ModuleDatabase,
  event: EventOf<typeof userTimeZoneUpdatedV1>,
): Promise<void> => {
  const { userId, timeZone } = event.payload;
  await db.$transaction((tx) =>
    applyUserTimeZoneChange(tx, { userId, timeZone, sourceVersion: event.sourceVersion }),
  );
};
