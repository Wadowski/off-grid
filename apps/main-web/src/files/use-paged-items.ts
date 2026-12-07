// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { PagedItemsState, PagedLoad, PagedRecord } from "./types.js";

export const usePagedItems = <Item>(
  key: string | null,
  load: PagedLoad<Item>,
): PagedItemsState<Item> => {
  const [record, setRecord] = useState<PagedRecord<Item>>({
    key,
    items: [],
    nextCursor: null,
    status: key === null ? "ready" : "loading",
    isLoadingMore: false,
    loadMoreFailed: false,
  });
  const latestRequest = useRef(0);

  const loadFirstPage = useCallback(async () => {
    if (key === null) {
      return;
    }
    const request = ++latestRequest.current;
    setRecord({
      key,
      items: [],
      nextCursor: null,
      status: "loading",
      isLoadingMore: false,
      loadMoreFailed: false,
    });
    try {
      const page = await load(null);
      if (request === latestRequest.current) {
        setRecord({
          key,
          items: page.items,
          nextCursor: page.nextCursor,
          status: "ready",
          isLoadingMore: false,
          loadMoreFailed: false,
        });
      }
    } catch {
      if (request === latestRequest.current) {
        setRecord({
          key,
          items: [],
          nextCursor: null,
          status: "failed",
          isLoadingMore: false,
          loadMoreFailed: false,
        });
      }
    }
  }, [key, load]);

  useEffect(() => {
    if (key === null) {
      latestRequest.current += 1;
      return;
    }
    void loadFirstPage();
  }, [key, loadFirstPage]);

  const loadMore = useCallback(async () => {
    if (key === null || record.key !== key || record.nextCursor === null || record.isLoadingMore) {
      return;
    }
    const request = ++latestRequest.current;
    setRecord((current) => ({ ...current, isLoadingMore: true, loadMoreFailed: false }));
    try {
      const page = await load(record.nextCursor);
      if (request === latestRequest.current) {
        setRecord((current) => ({
          ...current,
          items: [...current.items, ...page.items],
          nextCursor: page.nextCursor,
          isLoadingMore: false,
        }));
      }
    } catch {
      if (request === latestRequest.current) {
        setRecord((current) => ({ ...current, isLoadingMore: false, loadMoreFailed: true }));
      }
    }
  }, [key, load, record]);

  const isCurrent = record.key === key;
  return {
    items: isCurrent ? record.items : [],
    status: isCurrent ? record.status : key === null ? "ready" : "loading",
    hasMore: isCurrent && record.nextCursor !== null,
    isLoadingMore: isCurrent && record.isLoadingMore,
    loadMoreFailed: isCurrent && record.loadMoreFailed,
    loadMore,
    retry: loadFirstPage,
  };
};
