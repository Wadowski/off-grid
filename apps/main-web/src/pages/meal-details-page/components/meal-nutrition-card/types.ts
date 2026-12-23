// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealNutrientView, MealNutritionView } from "../../../../meals/types.js";

export type MealNutritionCardProps = {
  readonly nutrition: MealNutritionView;
};

export type NutrientProps = {
  readonly nutrient: MealNutrientView;
};

export type MealTagListProps = {
  readonly names: readonly string[];
  readonly tone: "neutral" | "warn";
};
