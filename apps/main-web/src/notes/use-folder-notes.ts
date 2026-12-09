// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  NoteListItem,
  FolderNotesRequest,
  FolderNotesState,
  FolderNotesStatus,
} from "./types.js";
import { listFolderNotes } from "./list-folder-notes.js";

export const useFolderNotes = (request: FolderNotesRequest): FolderNotesState => {
  const requestKey = JSON.stringify(request);
  const stableRequest = useMemo(() => JSON.parse(requestKey) as FolderNotesRequest, [requestKey]);
  const [status, setStatus] = useState<FolderNotesStatus>("loading");
  const [items, setItems] = useState<readonly NoteListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const latestRequest = useRef(0);

  useEffect(() => {
    const current = ++latestRequest.current;
    const isLatest = () => latestRequest.current === current;
    setStatus("loading");
    setItems([]);
    setNextCursor(null);
    setLoadingMore(false);
    listFolderNotes(stableRequest, null)
      .then((page) => {
        if (!isLatest()) {
          return;
        }
        setItems(page.items);
        setTotal(page.total);
        setNextCursor(page.nextCursor);
        setStatus("ready");
      })
      .catch(() => {
        if (isLatest()) {
          setStatus("failed");
        }
      });
  }, [stableRequest, attempt]);

  const loadMore = useCallback(() => {
    if (nextCursor === null || loadingMore) {
      return;
    }
    const current = latestRequest.current;
    setLoadingMore(true);
    listFolderNotes(stableRequest, nextCursor)
      .then((page) => {
        if (latestRequest.current !== current) {
          return;
        }
        setItems((previous) => [...previous, ...page.items]);
        setNextCursor(page.nextCursor);
        setLoadingMore(false);
      })
      .catch(() => {
        if (latestRequest.current === current) {
          setLoadingMore(false);
        }
      });
  }, [nextCursor, loadingMore, stableRequest]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return useMemo(
    () => ({
      status,
      items,
      total,
      hasMore: nextCursor !== null,
      loadingMore,
      loadMore,
      retry,
    }),
    [status, items, total, nextCursor, loadingMore, loadMore, retry],
  );
};
