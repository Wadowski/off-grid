// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EMPTY_NOTES_LIST_SNAPSHOT } from "./constants.js";
import { listNotesPage } from "./list-notes-page.js";
import { toNotesListSnapshot } from "./to-notes-list-snapshot.js";
import type { NotesListRequest, NotesListSnapshot, NotesListState } from "./types.js";

const EMPTY_NOTES_LIST_STATE = {
  items: [],
  total: 0,
  status: "ready",
  hasMore: false,
  isLoadingMore: false,
  loadMoreFailed: false,
} as const;

export const useNotesList = (request: NotesListRequest | null): NotesListState => {
  const requestKey = request === null ? null : JSON.stringify(request);
  const stableRequest = useMemo(
    () => (requestKey === null ? null : (JSON.parse(requestKey) as NotesListRequest)),
    [requestKey],
  );
  const [snapshot, setSnapshot] = useState<NotesListSnapshot>(EMPTY_NOTES_LIST_SNAPSHOT);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const latestRequest = useRef(0);
  const nextCursor = snapshot.nextCursor;

  const refresh = useCallback(async () => {
    if (stableRequest === null || requestKey === null) {
      return;
    }
    const token = ++latestRequest.current;
    setLoadedKey(requestKey);
    setSnapshot(EMPTY_NOTES_LIST_SNAPSHOT);
    try {
      const page = await listNotesPage(stableRequest, null);
      if (token === latestRequest.current) {
        setSnapshot(toNotesListSnapshot(page));
      }
    } catch {
      if (token === latestRequest.current) {
        setSnapshot({ ...EMPTY_NOTES_LIST_SNAPSHOT, status: "failed" });
      }
    }
  }, [requestKey, stableRequest]);

  const refreshQuietly = useCallback(async () => {
    if (stableRequest === null) {
      return;
    }
    const token = ++latestRequest.current;
    const page = await listNotesPage(stableRequest, null).catch(() => null);
    if (page !== null && token === latestRequest.current) {
      setSnapshot(toNotesListSnapshot(page));
    }
  }, [stableRequest]);

  const loadMore = useCallback(async () => {
    if (stableRequest === null || nextCursor === null) {
      return;
    }
    const token = ++latestRequest.current;
    setSnapshot((current) => ({ ...current, isLoadingMore: true, loadMoreFailed: false }));
    try {
      const page = await listNotesPage(stableRequest, nextCursor);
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
  }, [nextCursor, stableRequest]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (requestKey === null) {
    return { ...EMPTY_NOTES_LIST_STATE, refresh, refreshQuietly, loadMore };
  }
  if (loadedKey !== requestKey) {
    return {
      ...EMPTY_NOTES_LIST_STATE,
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
