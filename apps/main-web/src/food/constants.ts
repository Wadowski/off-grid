// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DisplayUnitCode } from "@offgrid/units";
import type { UnitChoice } from "./types.js";

export const FOOD_PAGE_SIZE = 25;

export const UNIT_CHOICE_TO_STORED_UNIT = {
  weight: "g",
  volume: "ml",
  piece: "piece",
} as const satisfies Record<UnitChoice, string>;

const MASS_NUTRIENT_DISPLAY_UNITS: readonly DisplayUnitCode[] = ["g", "mg", "ug", "oz"];

export const NUTRIENT_DISPLAY_UNITS_BY_REFERENCE_UNIT = {
  kcal: [],
  g: MASS_NUTRIENT_DISPLAY_UNITS,
  mg: MASS_NUTRIENT_DISPLAY_UNITS,
  ug: MASS_NUTRIENT_DISPLAY_UNITS,
} as const;

export const ALL_CATEGORIES_VALUE = "";

export const ADD_CATEGORY_VALUE = "__add-category__";

export const DISPLAY_UNIT_LABELS: Readonly<Record<DisplayUnitCode | "kcal", string>> = {
  ug: "µg",
  mg: "mg",
  g: "g",
  kg: "kg",
  oz: "oz",
  lb: "lb",
  ml: "ml",
  l: "l",
  tsp: "tsp",
  tbsp: "tbsp",
  cup: "cup",
  fl_oz: "fl oz",
  piece: "piece",
  kcal: "kcal",
};

export const INGREDIENTS_PATH = "/meals/ingredients";

export const PLANNER_FOOD_TYPES = ["breakfast", "lunch", "dinner", "snack"] as const;
