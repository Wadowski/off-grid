// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DisplayUnit, DisplayUnitCode } from "@offgrid/units";
import type { MealDraft, StoredIngredientUnit } from "./types.js";

export const MINUTES_PER_HOUR = 60;

export const MAX_STORED_INGREDIENT_QUANTITY = 99_999_999;

export const STORED_QUANTITY_DECIMALS = 4;

export const WHOLE_NUMBER_AMOUNT_THRESHOLD = 10;

export const UNIT_KIND_BY_STORED_UNIT: Readonly<Record<StoredIngredientUnit, DisplayUnit["kind"]>> =
  {
    g: "mass",
    ml: "volume",
    piece: "count",
  };

export const UNSTORABLE_UNIT_CODES: readonly DisplayUnitCode[] = ["ug"];

export const DEFAULT_INGREDIENT_QUANTITY = "100";

export const EMPTY_MEAL_DRAFT: MealDraft = {
  title: "",
  description: "",
  servings: "2",
  ingredients: [],
  steps: [{ instruction: "" }],
  names: new Map(),
};
