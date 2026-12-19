// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodNutrient, IngredientErrorTextId, NutrientInput } from "../../../../food/types.js";

export type NutrientFieldProps = {
  readonly nutrient: FoodNutrient;
  readonly input: NutrientInput | undefined;
  readonly errorTextId?: IngredientErrorTextId;
  readonly onChange: (code: string, input: NutrientInput) => void;
};
