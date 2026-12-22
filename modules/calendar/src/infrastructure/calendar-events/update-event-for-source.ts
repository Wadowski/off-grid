// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";

export const updateEventForSource = async (
  tx: ModuleTransaction,
  input: {
    readonly eventId: string;
    readonly title: string;
    readonly startsAt: Date;
    readonly endsAt: Date;
  },
): Promise<void> => {
  await tx.calendarEvent.update({
    where: { eventId: input.eventId },
    data: {
      title: input.title,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      version: { increment: 1 },
    },
  });
};
