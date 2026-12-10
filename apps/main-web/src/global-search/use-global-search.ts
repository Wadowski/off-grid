// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { SEARCH_DEBOUNCE_MS } from "./constants.js";
import { findSource } from "./find-source.js";
import { idleSourceStates } from "./idle-source-states.js";
import { loadSourceState } from "./load-source-state.js";
import { normalizeSearchQuery } from "./normalize-search-query.js";
import { SEARCH_SOURCES } from "./search-sources.js";
import type {
  GlobalSearchState,
  RegisteredSearchSource,
  SearchSourceId,
  SearchSourceState,
  SearchSourceStates,
} from "./types.js";
import { useDebouncedValue } from "../files/use-debounced-value.js";

export const useGlobalSearch = (
  query: string,
  sources: readonly RegisteredSearchSource[] = SEARCH_SOURCES,
): GlobalSearchState => {
  const normalizedQuery = normalizeSearchQuery(query);
  const debouncedQuery = useDebouncedValue(normalizedQuery, SEARCH_DEBOUNCE_MS);
  const [states, setStates] = useState<SearchSourceStates>(idleSourceStates);
  const controllerRef = useRef<AbortController | null>(null);

  const updateSource = useCallback((sourceId: SearchSourceId, state: SearchSourceState) => {
    setStates((previous) => ({ ...previous, [sourceId]: state }));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    controllerRef.current = controller;
    if (debouncedQuery === "") {
      setStates(idleSourceStates());
    } else {
      for (const source of sources) {
        void loadSourceState(source, debouncedQuery, controller.signal, updateSource);
      }
    }
    return () => controller.abort();
  }, [debouncedQuery, sources, updateSource]);

  const retry = useCallback(
    (sourceId: SearchSourceId) => {
      const source = findSource(sources, sourceId);
      const controller = controllerRef.current;
      if (source !== undefined && controller !== null && debouncedQuery !== "") {
        void loadSourceState(source, debouncedQuery, controller.signal, updateSource);
      }
    },
    [debouncedQuery, sources, updateSource],
  );

  return {
    states,
    isPending: normalizedQuery !== debouncedQuery,
    retry,
  };
};
