// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleTransaction } from "@offgrid/db";
import {
  systemCalendarRowsFor,
  type SystemCalendarRegistration,
} from "../../domain/system-resources/system-resource-registry.js";

// Creates the system calendars a new owner is missing. Safe to call again for the same owner:
// the unique index on (system key, owner) turns a second insert into a no-op.
export const provisionSystemCalendars = async (
  tx: ModuleTransaction,
  registrations: readonly SystemCalendarRegistration[],
  scope: "user" | "family",
  owner: { readonly userId?: string; readonly familyId?: string },
): Promise<void> => {
  const rows = systemCalendarRowsFor(registrations, scope, owner);
  if (rows.length === 0) {
    return;
  }
  await tx.calendar.createMany({
    data: rows.map((row) => ({
      calendarId: randomUUID(),
      userId: row.userId,
      familyId: row.familyId,
      name: row.name,
      color: "blue",
      isDefault: false,
      systemKey: row.systemKey,
      managedByModule: row.managedByModule,
      policy: row.policy,
    })),
    skipDuplicates: true,
  });
};
