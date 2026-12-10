// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useState } from "react";
import { webNotesClient } from "../../api/web-api-client.js";
import type { AsyncStatus } from "../../async-resource/types.js";
import { useDebouncedValue } from "../../files/use-debounced-value.js";
import { NOTES_SEARCH_DEBOUNCE_MS } from "../constants.js";
import { NOTE_SHARE_TARGET_PAGE_SIZE } from "./constants.js";
import { toTargetQuery } from "./to-target-query.js";
import type { NoteShareTarget, ShareTargetsState } from "./types.js";

type TargetPage = {
  readonly users: readonly NoteShareTarget[];
  readonly nextCursor: string | null;
};

export const useShareTargets = (
  familyId: string | undefined,
  excludedUserIds: readonly string[],
): ShareTargetsState => {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [targets, setTargets] = useState<readonly NoteShareTarget[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const debouncedQuery = useDebouncedValue(query, NOTES_SEARCH_DEBOUNCE_MS);

  const fetchPage = useCallback(
    (cursor: string | undefined): Promise<TargetPage> =>
      webNotesClient.listNoteShareTargets(
        { query: toTargetQuery(debouncedQuery), cursor, limit: NOTE_SHARE_TARGET_PAGE_SIZE },
        familyId,
      ),
    [debouncedQuery, familyId],
  );

  useEffect(() => {
    let active = true;
    setStatus("loading");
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

  const loadMore = useCallback(() => {
    if (nextCursor === null || loadingMore) {
      return;
    }
    setLoadingMore(true);
    fetchPage(nextCursor)
      .then((page) => {
        setTargets((current) => [...current, ...page.users]);
        setNextCursor(page.nextCursor);
      })
      .catch(() => setStatus("failed"))
      .finally(() => setLoadingMore(false));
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
    loadMore,
    retry,
  };
};
