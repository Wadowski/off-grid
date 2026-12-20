// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { FACT_NOTICES, INBOX_SUBSCRIBER_PREFIX, NOTIFICATIONS_MODULE_NAME } from "../constants.js";
import { handleFactNotice } from "./handle-fact-notice.js";
import type { NotificationChannel, NotificationsModuleContext } from "../types.js";

export const registerFactSubscribers = (
  context: NotificationsModuleContext,
  channels: readonly NotificationChannel[],
): void => {
  for (const { event, noticeType, recipientKey, dataKeys } of FACT_NOTICES) {
    context.eventBus.subscribe({
      name: `${INBOX_SUBSCRIBER_PREFIX}-${event.name}`,
      event,
      runAs: NOTIFICATIONS_MODULE_NAME,
      handler: async (received) =>
        handleFactNotice(context.db, channels, context.logger, {
          notificationId: received.id,
          userId: payloadField(received.payload, recipientKey),
          type: noticeType,
          data: Object.fromEntries(
            dataKeys.flatMap((key) =>
              payloadRecord.parse(received.payload)[key] === null
                ? []
                : [[key, payloadField(received.payload, key)] as const],
            ),
          ),
          createdAt: new Date(received.occurredAt),
        }),
    });
  }
};

const payloadRecord = z.record(z.string(), z.unknown());

const payloadField = (payload: unknown, key: string): string => {
  const value = payloadRecord.parse(payload)[key];
  if (typeof value !== "string") {
    throw new Error(`fact payload has no string field "${key}"`);
  }
  return value;
};
