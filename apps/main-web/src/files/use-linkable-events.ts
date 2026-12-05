// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { LINKABLE_EVENTS_SEARCH_DEBOUNCE_MS } from "./constants.js";
import { fetchLinkableEventsPage } from "./fetch-linkable-events-page.js";
import type { LinkableEvent, LinkableEventsState } from "./types.js";
import { useDebouncedValue } from "./use-debounced-value.js";

export const useLinkableEvents = (searchText: string): LinkableEventsState => {
  const query = useDebouncedValue(searchText.trim(), LINKABLE_EVENTS_SEARCH_DEBOUNCE_MS);
  const [events, setEvents] = useState<readonly LinkableEvent[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latestRequest.current;
    setStatus("loading");
    setIsLoadingMore(false);
    setLoadMoreFailed(false);
    try {
      const page = await fetchLinkableEventsPage(query, null);
      if (request === latestRequest.current) {
        setEvents(page.events);
        setNextCursor(page.nextCursor);
        setStatus("ready");
      }
    } catch {
      if (request === latestRequest.current) {
        setStatus("failed");
      }
    }
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  const loadMore = useCallback(async () => {
    if (nextCursor === null || isLoadingMore) {
      return;
    }
    const request = ++latestRequest.current;
    setIsLoadingMore(true);
    setLoadMoreFailed(false);
    try {
      const page = await fetchLinkableEventsPage(query, nextCursor);
      if (request === latestRequest.current) {
        setEvents((current) => [...current, ...page.events]);
        setNextCursor(page.nextCursor);
      }
    } catch {
      if (request === latestRequest.current) {
        setLoadMoreFailed(true);
      }
    } finally {
      if (request === latestRequest.current) {
        setIsLoadingMore(false);
      }
    }
  }, [isLoadingMore, nextCursor, query]);

  return {
    events,
    status,
    hasMore: nextCursor !== null,
    isLoadingMore,
    loadMoreFailed,
    loadMore,
    retry: load,
  };
};
