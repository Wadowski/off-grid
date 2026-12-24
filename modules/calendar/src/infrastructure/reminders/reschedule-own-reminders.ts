// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { isPast, remindAt } from "../../domain/reminders/compute-remind-at.js";
import type { RescheduleOptions, StartReminder } from "../../types.js";

export const rescheduleOwnReminders = async (
  tx: ModuleTransaction,
  { eventId, userId, startsAt }: StartReminder,
  { now, notifyPastStart }: RescheduleOptions,
): Promise<void> => {
  const reminders = await tx.eventReminder.findMany({ where: { eventId, userId } });
  for (const reminder of reminders) {
    const reminderAt = remindAt(startsAt, reminder.offsetMinutes);
    const notifiesAtOnce = notifyPastStart && reminder.offsetMinutes === 0;
    const isSkipped = !notifiesAtOnce && isPast(reminderAt, now);
    await tx.eventReminder.update({
      where: { reminderId: reminder.reminderId },
      data: { remindAt: reminderAt, firedAt: null, skippedAt: isSkipped ? now : null },
    });
  }
};
