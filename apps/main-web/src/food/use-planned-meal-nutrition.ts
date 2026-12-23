// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef, useState } from "react";
import { getMealVersionNutrition } from "./food-api.js";
import { toPlannedEnergy } from "./to-planned-energy.js";
import { toVersionKey } from "./to-version-key.js";
import type { EnergyByItem, FoodMealPlanItem, PlannedEnergy } from "./types.js";

export const usePlannedMealNutrition = (items: readonly FoodMealPlanItem[]): EnergyByItem => {
  const [energyByVersion, setEnergyByVersion] = useState<
    Readonly<Record<string, PlannedEnergy | undefined>>
  >({});
  const requested = useRef(new Set<string>());

  useEffect(() => {
    for (const item of items) {
      const key = toVersionKey(item.mealId, item.versionNumber);
      if (requested.current.has(key)) {
        continue;
      }
      requested.current.add(key);
      void getMealVersionNutrition(item.mealId, item.versionNumber)
        .then(({ nutrients }) =>
          setEnergyByVersion((current) => ({ ...current, [key]: toPlannedEnergy(nutrients) })),
        )
        .catch(() => undefined);
    }
  }, [items]);

  return Object.fromEntries(
    items.map((item) => [item.id, energyByVersion[toVersionKey(item.mealId, item.versionNumber)]]),
  );
};
