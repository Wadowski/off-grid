// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealCard, MealNutrientCell } from "./types.js";

export const toNutrientCells = (card: MealCard): readonly MealNutrientCell[] =>
  (
    [
      ["energy", "food.discovery.kcal"],
      ["protein", "food.discovery.protein"],
      ["carbohydrates", "food.discovery.carbs"],
      ["fat", "food.discovery.fat"],
    ] as const
  ).map(([code, labelTextId]) => {
    const nutrient = card[code];
    return {
      code,
      labelTextId,
      amount: nutrient === undefined ? undefined : Math.round(nutrient.amountPerServing),
      partial: nutrient?.partial ?? false,
    };
  });
