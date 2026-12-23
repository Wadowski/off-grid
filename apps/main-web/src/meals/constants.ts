// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDraft } from "./types.js";

export const MINUTES_PER_HOUR = 60;

export const MAX_STORED_INGREDIENT_QUANTITY = 99_999_999;

export const STORED_QUANTITY_DECIMALS = 4;

export const WHOLE_NUMBER_AMOUNT_THRESHOLD = 10;

export const VERSION_DATE_LOCALE = "en-US";

export const DEFAULT_INGREDIENT_QUANTITY = "100";

export const EMPTY_MEAL_DRAFT: MealDraft = {
  title: "",
  description: "",
  servings: "2",
  ingredients: [],
  steps: [{ instruction: "" }],
  names: new Map(),
};
