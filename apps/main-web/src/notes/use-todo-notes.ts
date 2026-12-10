// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadTodoFirstPages } from "./load-todo-first-pages.js";
import { loadTodoNextPages } from "./load-todo-next-pages.js";
import { mergeTodoPages } from "./merge-todo-pages.js";
import { useNotesChanged } from "./use-notes-changed.js";
import type { NoteOwner, NotesListStatus, TodoNotesState, TodoSourceState } from "./types.js";

export const useTodoNotes = (owners: readonly NoteOwner[]): TodoNotesState => {
  const ownersKey = owners.join(",");
  const ownerIds = useMemo(() => ownersKey.split(","), [ownersKey]);
  const [sources, setSources] = useState<readonly TodoSourceState[]>([]);
  const [status, setStatus] = useState<NotesListStatus>("loading");
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const latestRequest = useRef(0);

  const reload = useCallback(
    async (showLoading: boolean) => {
      const token = ++latestRequest.current;
      if (showLoading) {
        setStatus("loading");
      }
      try {
        const loaded = await loadTodoFirstPages(ownerIds);
        if (token === latestRequest.current) {
          setSources(loaded);
          setStatus("ready");
          setLoadMoreFailed(false);
          setIsLoadingMore(false);
        }
      } catch {
        if (token === latestRequest.current) {
          setStatus("failed");
        }
      }
    },
    [ownerIds],
  );

  const refresh = useCallback(() => reload(true), [reload]);
  const refreshQuietly = useCallback(() => reload(false), [reload]);

  const loadMore = useCallback(async () => {
    const token = ++latestRequest.current;
    setIsLoadingMore(true);
    setLoadMoreFailed(false);
    try {
      const next = await loadTodoNextPages(sources);
      if (token === latestRequest.current) {
        setSources(next);
        setIsLoadingMore(false);
      }
    } catch {
      if (token === latestRequest.current) {
        setIsLoadingMore(false);
        setLoadMoreFailed(true);
      }
    }
  }, [sources]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useNotesChanged(() => {
    void refreshQuietly();
  });

  return useMemo(
    () => ({
      status,
      items: mergeTodoPages(sources.map((source) => source.items)),
      total: sources.reduce((count, source) => count + source.total, 0),
      hasMore: sources.some((source) => source.nextCursor !== null),
      isLoadingMore,
      loadMoreFailed,
      refresh,
      refreshQuietly,
      loadMore,
    }),
    [status, sources, isLoadingMore, loadMoreFailed, refresh, refreshQuietly, loadMore],
  );
};
