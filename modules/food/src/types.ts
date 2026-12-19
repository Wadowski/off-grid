// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { CurrentUserId } from "@offgrid/http";
import type { FOOD_LOCALES } from "./constants.js";

export interface FoodRouteContext {
  readonly db: ModuleDatabase;
  readonly currentUserId: CurrentUserId;
}

export interface FoodUnitRecord {
  readonly code: "g" | "ml" | "piece";
  readonly kind: "mass" | "volume" | "count";
}

export type FoodLocale = (typeof FOOD_LOCALES)[number];

export interface LocalizedNameRow {
  readonly locale: string;
  readonly name: string;
}

export interface NutrientRow {
  readonly code: string;
  readonly nutrientGroup: string;
  readonly unit: string;
  readonly translations: readonly LocalizedNameRow[];
}

export interface CodedNameRow {
  readonly code: string;
  readonly translations: readonly LocalizedNameRow[];
}

export interface NutrientRecord {
  readonly code: string;
  readonly group: "macro" | "micro";
  readonly unit: "kcal" | "g" | "mg" | "ug";
  readonly name: string;
}

export interface CodedNameRecord {
  readonly code: string;
  readonly name: string;
}

export interface IngredientCategoryInsert {
  readonly code: string;
  readonly name: string;
  readonly createdBy: string;
}

export type CreateIngredientCategoryOutcome =
  | { readonly outcome: "created"; readonly value: CodedNameRecord }
  | { readonly outcome: "conflict" }
  | { readonly outcome: "invalid" };
