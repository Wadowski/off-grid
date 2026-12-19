// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { EMPTY_LIST_COUNTS } from "./constants.js";
import { loadListCounts } from "./load-list-counts.js";
import type { ListCounts, ListsRailState } from "./types.js";

export const useListsRail = (): ListsRailState => {
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [counts, setCounts] = useState<ListCounts>(EMPTY_LIST_COUNTS);
  const latestRequest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current;
    try {
      const loaded = await loadListCounts();
      if (latestRequest.current === request) {
        setCounts(loaded);
        setStatus("ready");
      }
    } catch {
      if (latestRequest.current === request) {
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

  return useMemo(() => ({ status, counts, refresh, retry }), [status, counts, refresh, retry]);
};
