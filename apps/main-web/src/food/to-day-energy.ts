// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DayEnergy, EnergyByItem, FoodMealPlanItem } from "./types.js";

export const toDayEnergy = (
  items: readonly FoodMealPlanItem[],
  energyByItem: EnergyByItem,
): DayEnergy | undefined => {
  const counted = items.filter((item) => item.status !== "skipped");
  const known = counted.flatMap((item) => energyByItem[item.id] ?? []);
  return known.length === 0
    ? undefined
    : {
        amount: known.reduce((total, energy) => total + energy.amountPerServing, 0),
        partial: known.length < counted.length || known.some((energy) => energy.partial),
      };
};
