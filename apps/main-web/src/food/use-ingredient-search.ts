// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { searchFoodIngredients } from "./food-api.js";
import { toIngredientSearchQuery } from "./to-ingredient-search-query.js";
import type { FoodIngredient, IngredientSearchInput, IngredientSearchState } from "./types.js";

export const useIngredientSearch = (input: IngredientSearchInput): IngredientSearchState => {
  const { query, categoryCode } = input;
  const [ingredients, setIngredients] = useState<readonly FoodIngredient[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [isCatalogEmpty, setIsCatalogEmpty] = useState(false);
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latestRequest.current;
    setStatus("loading");
    try {
      const searchQuery = toIngredientSearchQuery({ query, categoryCode }, undefined);
      const page = await searchFoodIngredients(searchQuery);
      if (request === latestRequest.current) {
        setIsCatalogEmpty(
          searchQuery.q === undefined &&
            searchQuery.category === undefined &&
            page.ingredients.length === 0,
        );
        setIngredients(page.ingredients);
        setNextCursor(page.nextCursor);
        setStatus("ready");
      }
    } catch {
      if (request === latestRequest.current) {
        setStatus("failed");
      }
    }
  }, [query, categoryCode]);

  const loadMore = useCallback(async () => {
    if (nextCursor === null || loadingMore) {
      return;
    }
    const request = latestRequest.current;
    setLoadingMore(true);
    try {
      const page = await searchFoodIngredients(
        toIngredientSearchQuery({ query, categoryCode }, nextCursor),
      );
      if (request === latestRequest.current) {
        setIngredients((current) => [...current, ...page.ingredients]);
        setNextCursor(page.nextCursor);
      }
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore, query, categoryCode]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    ingredients,
    status,
    hasMore: nextCursor !== null,
    loadingMore,
    isCatalogEmpty,
    loadMore,
    reload,
  };
};
