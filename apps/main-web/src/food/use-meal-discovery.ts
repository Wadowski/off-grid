// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { useDebouncedValue } from "../files/use-debounced-value.js";
import { toMealCard } from "../meals/to-meal-card.js";
import { MEAL_DISCOVERY_SEARCH_DEBOUNCE_MS } from "./constants.js";
import { listMealTypes, searchFoodMeals } from "./food-api.js";
import { toMealSearchQuery } from "./to-meal-search-query.js";
import type {
  FoodMealSearchResult,
  FoodMealType,
  MealDiscoveryFilters,
  MealDiscoveryState,
} from "./types.js";

export const useMealDiscovery = (filters: MealDiscoveryFilters): MealDiscoveryState => {
  const debouncedQuery = useDebouncedValue(filters.query, MEAL_DISCOVERY_SEARCH_DEBOUNCE_MS);
  const searchKey = JSON.stringify({ ...filters, query: debouncedQuery.trim() });
  const [meals, setMeals] = useState<readonly FoodMealSearchResult[]>([]);
  const [mealTypes, setMealTypes] = useState<readonly FoodMealType[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const latestSearch = useRef(new AbortController());

  const reload = useCallback(async () => {
    latestSearch.current.abort();
    const search = new AbortController();
    latestSearch.current = search;
    setStatus("loading");
    setLoadingMore(false);
    setLoadMoreFailed(false);
    try {
      const [page, types] = await Promise.all([
        searchFoodMeals(toMealSearchQuery(JSON.parse(searchKey), undefined), search.signal),
        listMealTypes(search.signal),
      ]);
      if (!search.signal.aborted) {
        setMeals(page.meals);
        setMealTypes(types);
        setNextCursor(page.nextCursor);
        setStatus("ready");
      }
    } catch {
      if (!search.signal.aborted) {
        setStatus("failed");
      }
    }
  }, [searchKey]);

  const loadMore = useCallback(async () => {
    if (nextCursor === null || loadingMore) {
      return;
    }
    const search = latestSearch.current;
    setLoadingMore(true);
    setLoadMoreFailed(false);
    try {
      const page = await searchFoodMeals(
        toMealSearchQuery(JSON.parse(searchKey), nextCursor),
        search.signal,
      );
      if (!search.signal.aborted) {
        setMeals((current) => [...current, ...page.meals]);
        setNextCursor(page.nextCursor);
      }
    } catch {
      if (!search.signal.aborted) {
        setLoadMoreFailed(true);
      }
    } finally {
      if (!search.signal.aborted) {
        setLoadingMore(false);
      }
    }
  }, [nextCursor, loadingMore, searchKey]);

  useEffect(() => {
    void reload();
    return () => latestSearch.current.abort();
  }, [reload]);

  const cards = useMemo(() => meals.map((meal) => toMealCard(meal, mealTypes)), [meals, mealTypes]);

  return {
    cards,
    mealTypes,
    status,
    hasMore: nextCursor !== null,
    loadingMore,
    loadMoreFailed,
    loadMore,
    reload,
  };
};
