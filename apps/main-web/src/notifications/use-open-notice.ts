// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useOpenEventRoute } from "../calendar-events/use-open-event-route.js";
import type { NotificationItem } from "./inbox-store/types.js";
import { noteTargetPath } from "./note-target-path.js";

export const useOpenNotice = (
  markRead: (notificationId: string) => Promise<void>,
): ((notice: NotificationItem) => Promise<void>) => {
  const openEvent = useOpenEventRoute();
  const navigate = useNavigate();
  return useCallback(
    async (notice: NotificationItem) => {
      await markRead(notice.id);
      const eventId = notice.data.eventId;
      if (eventId !== undefined) {
        openEvent(eventId);
        return;
      }
      if (notice.data.noteId !== undefined) {
        navigate(noteTargetPath());
      }
    },
    [markRead, navigate, openEvent],
  );
};
