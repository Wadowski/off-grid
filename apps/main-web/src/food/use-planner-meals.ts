// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { useDebouncedValue } from "../files/use-debounced-value.js";
import { MEAL_DISCOVERY_SEARCH_DEBOUNCE_MS, PLANNER_MEAL_LIMIT } from "./constants.js";
import { searchFoodMeals } from "./food-api.js";
import { toPlannerMeal } from "./to-planner-meal.js";
import type { PlannerMeal } from "./types.js";

export const usePlannerMeals = (query: string) => {
  const search = useDebouncedValue(query, MEAL_DISCOVERY_SEARCH_DEBOUNCE_MS).trim();
  const [meals, setMeals] = useState<readonly PlannerMeal[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const latestSearch = useRef(new AbortController());

  const reload = useCallback(async () => {
    latestSearch.current.abort();
    const request = new AbortController();
    latestSearch.current = request;
    setStatus("loading");
    try {
      const page = await searchFoodMeals(
        { ...(search === "" ? {} : { q: search }), limit: PLANNER_MEAL_LIMIT },
        request.signal,
      );
      if (!request.signal.aborted) {
        setMeals(page.meals.map(toPlannerMeal));
        setStatus("ready");
      }
    } catch {
      if (!request.signal.aborted) {
        setStatus("failed");
      }
    }
  }, [search]);

  useEffect(() => {
    void reload();
    return () => latestSearch.current.abort();
  }, [reload]);

  return { meals, status, search, reload };
};
