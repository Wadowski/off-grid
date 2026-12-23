// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutrientAmount, PlannedEnergy } from "./types.js";

export const toPlannedEnergy = (
  nutrients: readonly NutrientAmount[],
): PlannedEnergy | undefined => {
  const energy = nutrients.find((nutrient) => nutrient.code === "energy");
  return energy === undefined
    ? undefined
    : { amountPerServing: energy.amountPerServing, partial: energy.partial };
};
