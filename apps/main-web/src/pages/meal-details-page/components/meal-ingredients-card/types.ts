// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDetailIngredient } from "../../../../meals/types.js";

export type MealIngredientsCardProps = {
  readonly ingredients: readonly MealDetailIngredient[];
};
