// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type {
  FoodNutrient,
  IngredientErrorTextId,
  IngredientFormValues,
  NutrientInput,
} from "../../../../food/types.js";

export type NutrientFieldsProps = {
  readonly basisTextId: ParseKeys;
  readonly nutrients: readonly FoodNutrient[];
  readonly values: IngredientFormValues["nutrients"];
  readonly errors: Readonly<Record<string, IngredientErrorTextId>>;
  readonly onChange: (code: string, input: NutrientInput) => void;
};
