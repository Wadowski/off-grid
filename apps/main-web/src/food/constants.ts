// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DisplayUnitCode } from "@offgrid/units";

export const FOOD_PAGE_SIZE = 25;

export const UNIT_CHOICE_TO_STORED_UNIT = {
  weight: "g",
  volume: "ml",
  piece: "piece",
} as const;

const MASS_NUTRIENT_DISPLAY_UNITS: readonly DisplayUnitCode[] = ["g", "mg", "ug", "oz"];

export const NUTRIENT_DISPLAY_UNITS_BY_REFERENCE_UNIT = {
  kcal: [],
  g: MASS_NUTRIENT_DISPLAY_UNITS,
  mg: MASS_NUTRIENT_DISPLAY_UNITS,
  ug: MASS_NUTRIENT_DISPLAY_UNITS,
} as const;

export const ALL_CATEGORIES_VALUE = "";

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

export const MEAL_DISCOVERY_SEARCH_DEBOUNCE_MS = 250;

export const PREP_TIME_OPTIONS_MINUTES: readonly number[] = [15, 30, 60];

export const MEAL_DISCOVERY_PATH = "/meals";

export const EMPTY_DISCOVERY_FILTERS = {
  query: "",
  typeCodes: [],
  dietTypeCodes: [],
  allergenCodes: [],
  maxPrepMinutes: undefined,
} as const;

export const ADD_TO_PLAN_DATE_CHOICES = 5;

export const ANY_PREP_TIME_CODE = "any";

export const PLANNER_WIDE_MEDIA_QUERY = "(min-width: 900px)";

export const PLANNER_MEAL_LIMIT = 100;

export const PLANNER_LIBRARY_PROBE_LIMIT = 1;

export const GRID_SKELETON_CELL_COUNT = 40;

export const PLANNER_PATH = "/meals/planner";

export const NUTRITION_PATH = "/meals/planner/nutrition";

export const ENERGY_CODE = "energy";

export const SALT_CODE = "salt";

export const MACRO_TILE_CODES = [
  { code: "carbohydrates", detailCode: "sugars" },
  { code: "protein", detailCode: "fiber" },
  { code: "fat", detailCode: "saturated_fat" },
] as const;
