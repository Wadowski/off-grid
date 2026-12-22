// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import { getMealVersion } from "./food-api.js";
import { overduePrepLabels, planStart } from "./meal-plan-prep.js";
import type { FoodMealPlanItem, StepsByVersion } from "./types.js";

const versionKey = (item: FoodMealPlanItem) => `${item.mealId}:${item.versionNumber}`;

const isPending = (item: FoodMealPlanItem) => item.status === "planned";

export const useOverduePrepLabels = (
  items: readonly FoodMealPlanItem[],
): Readonly<Record<string, readonly string[]>> => {
  const [stepsByVersion, setStepsByVersion] = useState<StepsByVersion>({});

  useEffect(() => {
    const missing = new Map(
      items
        .filter((item) => isPending(item) && stepsByVersion[versionKey(item)] === undefined)
        .map((item) => [versionKey(item), item] as const),
    );
    for (const [key, item] of missing) {
      void getMealVersion(item.mealId, item.versionNumber)
        .then((version) => setStepsByVersion((current) => ({ ...current, [key]: version.steps })))
        .catch(() => undefined);
    }
  }, [items, stepsByVersion]);

  const now = new Date();
  return Object.fromEntries(
    items
      .filter(isPending)
      .map((item) => [
        item.id,
        overduePrepLabels(
          stepsByVersion[versionKey(item)] ?? [],
          planStart(item.date, item.startTime),
          now,
        ),
      ]),
  );
};
