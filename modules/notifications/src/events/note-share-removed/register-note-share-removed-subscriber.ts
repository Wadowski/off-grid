// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareRemovedV1 } from "@offgrid/contracts";
import {
  INBOX_SUBSCRIBER_PREFIX,
  NOTIFICATIONS_MODULE_NAME,
  SHARED_NOTES_CHANGED_SIGNAL,
} from "../../constants.js";
import type { NotificationHub, NotificationsModuleContext } from "../../types.js";

export const registerNoteShareRemovedSubscriber = (
  context: NotificationsModuleContext,
  hub: NotificationHub,
): void => {
  context.eventBus.subscribe({
    name: `${INBOX_SUBSCRIBER_PREFIX}-${noteShareRemovedV1.name}`,
    event: noteShareRemovedV1,
    runAs: NOTIFICATIONS_MODULE_NAME,
    handler: async (received) => {
      hub.publishSignal(received.payload.sharedWithUserId, SHARED_NOTES_CHANGED_SIGNAL);
    },
  });
};
