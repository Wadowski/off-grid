// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { useDebouncedValue } from "../files/use-debounced-value.js";
import type { ShareTarget, ShareTargetsState } from "@offgrid/ui";
import { SHARE_TARGET_PAGE_SIZE } from "./constants.js";
import { toTargetQuery } from "./to-target-query.js";
import type { ShareTargetLoader, ShareTargetPage } from "./types.js";

export const useShareTargetSearch = (
  loadPage: ShareTargetLoader,
  familyId: string | undefined,
  excludedUserIds: readonly string[],
  debounceMs: number,
): ShareTargetsState => {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [targets, setTargets] = useState<readonly ShareTarget[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const loadMoreScopeRef = useRef<{ active: boolean } | null>(null);
  const debouncedQuery = useDebouncedValue(query, debounceMs);

  const fetchPage = useCallback(
    (cursor: string | undefined): Promise<ShareTargetPage> =>
      loadPage(
        { query: toTargetQuery(debouncedQuery), cursor, limit: SHARE_TARGET_PAGE_SIZE },
        familyId,
      ),
    [loadPage, debouncedQuery, familyId],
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
