// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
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
  const [snapshot, setSnapshot] = useState<NotesListSnapshot>(EMPTY_NOTES_LIST_SNAPSHOT);
  const [loadedRequest, setLoadedRequest] = useState<NotesListRequest | null>(null);
  const latestRequest = useRef(0);
  const nextCursor = snapshot.nextCursor;

  const loadFirstPage = useCallback(
    async (
      target: NotesListRequest,
      token: number,
      onFailure: () => void,
    ): Promise<void> => {
      try {
        const page = await listNotesPage(target, null);
        if (token === latestRequest.current) {
          setSnapshot(toNotesListSnapshot(page));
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
    setSnapshot(EMPTY_NOTES_LIST_SNAPSHOT);
    await loadFirstPage(request, token, () =>
      setSnapshot({ ...EMPTY_NOTES_LIST_SNAPSHOT, status: "failed" }),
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
      const page = await listNotesPage(request, nextCursor);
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
    return { ...EMPTY_NOTES_LIST_STATE, refresh, refreshQuietly, loadMore };
  }
  if (loadedRequest !== request) {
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
