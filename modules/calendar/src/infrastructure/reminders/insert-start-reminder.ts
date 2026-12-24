// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleTransaction } from "@offgrid/db";
import type { StartReminder } from "../../types.js";

export const insertStartReminder = async (
  tx: ModuleTransaction,
  reminder: StartReminder,
  skippedAt: Date | null,
): Promise<void> => {
  await tx.eventReminder.create({
    data: {
      reminderId: randomUUID(),
      eventId: reminder.eventId,
      userId: reminder.userId,
      offsetMinutes: 0,
      remindAt: reminder.startsAt,
      skippedAt,
    },
  });
};
