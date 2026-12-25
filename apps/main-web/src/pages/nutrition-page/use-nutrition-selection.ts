// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useSearchParams } from "react-router-dom";
import { initialPlannerDate } from "../meal-planner-page/initial-planner-date.js";
import type { NutritionSelection, NutritionSelectionChange } from "./types.js";

export const useNutritionSelection = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selection: NutritionSelection = {
    date: initialPlannerDate(searchParams.get("date")),
    period: searchParams.get("period") === "day" ? "day" : "week",
    requestedMember: searchParams.get("member"),
  };
  const select = (change: NutritionSelectionChange, { keepHistory = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    next.set("date", selection.date);
    for (const [key, value] of Object.entries(change)) {
      next.set(key, value);
    }
    setSearchParams(next, { replace: !keepHistory });
  };

  return { selection, select };
};
