// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { loadSharedWithMe } from "./load-shared-with-me.js";
import { useSharedFallbackRefresh } from "../shares/use-shared-fallback-refresh.js";
import { useSharedInboxRefresh } from "./use-shared-inbox-refresh.js";
import { useSharedSignalRefresh } from "./use-shared-signal-refresh.js";
import { useNotificationsInboxContext } from "../notifications/inbox-context/use-notifications-inbox-context.js";
import type { SharedNotesGroup, SharedWithMeState } from "./types.js";

export const useSharedWithMe = (): SharedWithMeState => {
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [groups, setGroups] = useState<readonly SharedNotesGroup[]>([]);
  const latestRequest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current;
    const isLatest = () => latestRequest.current === request;
    try {
      const loaded = await loadSharedWithMe();
      if (isLatest()) {
        setGroups(loaded);
        setStatus("ready");
      }
    } catch {
      if (isLatest()) {
        setStatus("failed");
      }
    }
  }, []);

  const retry = useCallback(async () => {
    setStatus("loading");
    await refresh();
  }, [refresh]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const refreshInBackground = useCallback(() => void refresh(), [refresh]);
  useSharedFallbackRefresh(refreshInBackground);
  useSharedInboxRefresh(refreshInBackground);
  const { sharedNotesSignal } = useNotificationsInboxContext();
  useSharedSignalRefresh(sharedNotesSignal, refreshInBackground);

  return useMemo(() => ({ status, groups, refresh, retry }), [status, groups, refresh, retry]);
};
