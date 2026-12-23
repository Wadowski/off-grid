// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { useDebouncedValue } from "../files/use-debounced-value.js";
import { MEAL_DISCOVERY_SEARCH_DEBOUNCE_MS, PLANNER_MEAL_LIMIT } from "./constants.js";
import { searchFoodMeals } from "./food-api.js";
import { toPlannerMeal } from "./to-planner-meal.js";
import type { PlannerMealsResult } from "./types.js";

export const usePlannerMeals = (query: string, limit: number = PLANNER_MEAL_LIMIT) => {
  const search = useDebouncedValue(query, MEAL_DISCOVERY_SEARCH_DEBOUNCE_MS).trim();
  const [result, setResult] = useState<PlannerMealsResult>({ meals: [], search: "" });
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const latestSearch = useRef(new AbortController());

  const reload = useCallback(async () => {
    latestSearch.current.abort();
    const request = new AbortController();
    latestSearch.current = request;
    setStatus((current) => (current === "failed" ? "loading" : current));
    try {
      const page = await searchFoodMeals(
        { ...(search === "" ? {} : { q: search }), limit },
        request.signal,
      );
      if (!request.signal.aborted) {
        setResult({ meals: page.meals.map(toPlannerMeal), search });
        setStatus("ready");
      }
    } catch {
      if (!request.signal.aborted) {
        setStatus("failed");
      }
    }
  }, [search, limit]);

  useEffect(() => {
    void reload();
    return () => latestSearch.current.abort();
  }, [reload]);

  return { ...result, status, reload };
};
