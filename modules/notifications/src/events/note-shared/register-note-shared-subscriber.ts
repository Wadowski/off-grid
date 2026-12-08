// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareAddedV1 } from "@offgrid/contracts";
import { INBOX_SUBSCRIBER_PREFIX, NOTIFICATIONS_MODULE_NAME } from "../../constants.js";
import type { NotificationChannel, NotificationsModuleContext } from "../../types.js";
import { handleFactNotice } from "../handle-fact-notice.js";
import { readNoteSharedContext } from "./read-note-shared-context.js";

export const registerNoteSharedSubscriber = (
  context: NotificationsModuleContext,
  channels: readonly NotificationChannel[],
): void => {
  context.eventBus.subscribe({
    name: `${INBOX_SUBSCRIBER_PREFIX}-${noteShareAddedV1.name}`,
    event: noteShareAddedV1,
    runAs: NOTIFICATIONS_MODULE_NAME,
    handler: async (received) => {
      const { noteId, sharedWithUserId, sharedByUserId } = received.payload;
      const shared = await readNoteSharedContext(
        context.db,
        sharedWithUserId,
        sharedByUserId,
        noteId,
      );
      if (shared.alreadyNoticed) {
        return;
      }
      await handleFactNotice(context.db, channels, context.logger, {
        notificationId: received.id,
        userId: sharedWithUserId,
        type: "note-shared",
        data: { noteId, sharedByUserId, sharedByDisplayName: shared.sharedByDisplayName },
        createdAt: new Date(received.occurredAt),
      });
    },
  });
};
