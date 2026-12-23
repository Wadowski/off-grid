// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { useSharedFallbackRefresh } from "../shares/use-shared-fallback-refresh.js";
import { loadListSharedWithMe } from "./load-list-shared-with-me.js";
import type { ListSharedWithMeGroup } from "./types.js";

export const useListSharedWithMe = () => {
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [groups, setGroups] = useState<readonly ListSharedWithMeGroup[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const latestRequest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current;
    const isLatest = () => latestRequest.current === request;
    try {
      const loaded = await loadListSharedWithMe();
      if (isLatest()) {
        setGroups(loaded);
        setStatus("ready");
        setHasLoaded(true);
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

  return useMemo(
    () => ({ status, hasLoaded, groups, refresh, retry }),
    [status, hasLoaded, groups, refresh, retry],
  );
};
