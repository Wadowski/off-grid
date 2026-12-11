// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { webNotesClient } from "../../api/web-api-client.js";
import type { AsyncStatus } from "../../async-resource/types.js";
import { useDebouncedValue } from "../../files/use-debounced-value.js";
import { NOTES_SEARCH_DEBOUNCE_MS } from "../constants.js";
import { NOTE_SHARE_TARGET_PAGE_SIZE } from "./constants.js";
import { toTargetQuery } from "./to-target-query.js";
import type { NoteShareTarget, ShareTargetPage, ShareTargetsState } from "./types.js";

export const useShareTargets = (
  familyId: string | undefined,
  excludedUserIds: readonly string[],
): ShareTargetsState => {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [targets, setTargets] = useState<readonly NoteShareTarget[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const loadMoreScopeRef = useRef<{ active: boolean } | null>(null);
  const debouncedQuery = useDebouncedValue(query, NOTES_SEARCH_DEBOUNCE_MS);

  const fetchPage = useCallback(
    (cursor: string | undefined): Promise<ShareTargetPage> =>
      webNotesClient.listNoteShareTargets(
        { query: toTargetQuery(debouncedQuery), cursor, limit: NOTE_SHARE_TARGET_PAGE_SIZE },
        familyId,
      ),
    [debouncedQuery, familyId],
  );

  useEffect(() => {
    let active = true;
    setStatus("loading");
    setNextCursor(null);
    setLoadMoreFailed(false);
    fetchPage(undefined)
      .then((page) => {
        if (active) {
          setTargets(page.users);
          setNextCursor(page.nextCursor);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (active) {
          setStatus("failed");
        }
      });
    return () => {
      active = false;
    };
  }, [fetchPage, retryCount]);

  useEffect(() => {
    const scope = { active: true };
    loadMoreScopeRef.current = scope;
    setLoadingMore(false);
    setLoadMoreFailed(false);
    return () => {
      scope.active = false;
    };
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    const scope = loadMoreScopeRef.current;
    if (nextCursor === null || loadingMore || scope === null) {
      return;
    }
    setLoadingMore(true);
    setLoadMoreFailed(false);
    fetchPage(nextCursor)
      .then((page) => {
        if (scope.active) {
          setTargets((current) => [...current, ...page.users]);
          setNextCursor(page.nextCursor);
        }
      })
      .catch(() => {
        if (scope.active) {
          setLoadMoreFailed(true);
        }
      })
      .finally(() => {
        if (scope.active) {
          setLoadingMore(false);
        }
      });
  }, [fetchPage, nextCursor, loadingMore]);

  const retry = useCallback(() => setRetryCount((count) => count + 1), []);

  const visibleTargets = useMemo(
    () => targets.filter((target) => !excludedUserIds.includes(target.userId)),
    [targets, excludedUserIds],
  );

  return {
    query,
    setQuery,
    status,
    targets: visibleTargets,
    nextCursor,
    loadingMore,
    loadMoreFailed,
    loadMore,
    retry,
  };
};
