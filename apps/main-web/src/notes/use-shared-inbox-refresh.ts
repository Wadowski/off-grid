// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import { useNotificationsInboxContext } from "../notifications/inbox-context/use-notifications-inbox-context.js";
import { toNoteSharedIds } from "./to-note-shared-ids.js";

export const useSharedInboxRefresh = (refresh: () => void): void => {
  const inbox = useNotificationsInboxContext();
  const knownIds = useRef<ReadonlySet<string> | null>(null);

  useEffect(() => {
    const sharedIds = toNoteSharedIds(inbox.items);
    const previous = knownIds.current;
    knownIds.current = new Set(sharedIds);
    if (previous !== null && sharedIds.some((id) => !previous.has(id))) {
      refresh();
    }
  }, [inbox.items, refresh]);
};
