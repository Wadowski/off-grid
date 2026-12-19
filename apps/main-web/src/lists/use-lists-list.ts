// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { EMPTY_LISTS_LIST_SNAPSHOT, EMPTY_LISTS_LIST_STATE } from "./constants.js";
import { listListsPage } from "./list-lists-page.js";
import { toListSnapshot } from "./to-list-snapshot.js";
import type { ListsListRequest, ListsListSnapshot, ListsListState } from "./types.js";

export const useListsList = (request: ListsListRequest | null): ListsListState => {
  const [snapshot, setSnapshot] = useState<ListsListSnapshot>(EMPTY_LISTS_LIST_SNAPSHOT);
  const [loadedRequest, setLoadedRequest] = useState<ListsListRequest | null>(null);
  const latestRequest = useRef(0);
  const nextCursor = snapshot.nextCursor;

  const loadFirstPage = useCallback(
    async (target: ListsListRequest, token: number, onFailure: () => void): Promise<void> => {
      try {
        const page = await listListsPage(target, null);
        if (token === latestRequest.current) {
          setSnapshot(toListSnapshot(page));
        }
      } catch {
        if (token === latestRequest.current) {
          onFailure();
        }
      }
    },
    [],
  );

  const refresh = useCallback(async () => {
    if (request === null) {
      return;
    }
    const token = ++latestRequest.current;
    setLoadedRequest(request);
    setSnapshot(EMPTY_LISTS_LIST_SNAPSHOT);
    await loadFirstPage(request, token, () =>
      setSnapshot({ ...EMPTY_LISTS_LIST_SNAPSHOT, status: "failed" }),
    );
  }, [loadFirstPage, request]);

  const refreshQuietly = useCallback(async () => {
    if (request === null) {
      return;
    }
    const token = ++latestRequest.current;
    await loadFirstPage(request, token, () => undefined);
  }, [loadFirstPage, request]);

  const loadMore = useCallback(async () => {
    if (request === null || nextCursor === null) {
      return;
    }
    const token = ++latestRequest.current;
    setSnapshot((current) => ({ ...current, isLoadingMore: true, loadMoreFailed: false }));
    try {
      const page = await listListsPage(request, nextCursor);
      if (token === latestRequest.current) {
        setSnapshot((current) => ({
          ...current,
          items: [...current.items, ...page.items],
          total: page.total,
          nextCursor: page.nextCursor,
          isLoadingMore: false,
        }));
      }
    } catch {
      if (token === latestRequest.current) {
        setSnapshot((current) => ({ ...current, isLoadingMore: false, loadMoreFailed: true }));
      }
    }
  }, [nextCursor, request]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (request === null) {
    return { ...EMPTY_LISTS_LIST_STATE, refresh, refreshQuietly, loadMore };
  }
  if (loadedRequest !== request) {
    return {
      ...EMPTY_LISTS_LIST_STATE,
      status: "loading",
      refresh,
      refreshQuietly,
      loadMore,
    };
  }
  return {
    items: snapshot.items,
    total: snapshot.total,
    status: snapshot.status,
    hasMore: snapshot.nextCursor !== null,
    isLoadingMore: snapshot.isLoadingMore,
    loadMoreFailed: snapshot.loadMoreFailed,
    refresh,
    refreshQuietly,
    loadMore,
  };
};
