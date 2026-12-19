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

export type IngredientUnit = FoodUnitRecord["code"];

export interface IngredientNutrientValue {
  readonly code: string;
  readonly amount: number;
}

export interface IngredientTranslations {
  readonly en?: string | undefined;
  readonly pl?: string | undefined;
}

export interface IngredientRow {
  readonly id: string;
  readonly name: string;
  readonly nameKey: string;
  readonly categoryCode: string;
  readonly unit: string;
  readonly createdBy: string;
  readonly archivedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly version: number;
  readonly nutrients: readonly {
    readonly nutrientCode: string;
    readonly amount: { toNumber(): number };
  }[];
  readonly allergens: readonly { readonly allergenCode: string }[];
  readonly dietTypes: readonly { readonly dietTypeCode: string }[];
  readonly translations: readonly LocalizedNameRow[];
}

export interface IngredientRecord {
  readonly id: string;
  readonly name: string;
  readonly categoryCode: string;
  readonly unit: IngredientUnit;
  readonly nutrients: readonly IngredientNutrientValue[];
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
  readonly translations: IngredientTranslations;
  readonly createdBy: string;
  readonly archivedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly version: number;
}

export interface IngredientSets {
  readonly nutrients: readonly IngredientNutrientValue[];
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
  readonly translations: IngredientTranslations;
}

export interface NewIngredient extends IngredientSets {
  readonly name: string;
  readonly categoryCode: string;
  readonly unit: IngredientUnit;
}

export interface IngredientChanges extends Partial<IngredientSets> {
  readonly version: number;
  readonly name?: string | undefined;
  readonly categoryCode?: string | undefined;
}

export interface IngredientInsert extends NewIngredient {
  readonly id: string;
  readonly nameKey: string;
  readonly createdBy: string;
}

export interface IngredientRowFields {
  readonly name?: string | undefined;
  readonly nameKey?: string | undefined;
  readonly categoryCode?: string | undefined;
}

export interface IngredientReferenceCodes {
  readonly categoryCode?: string | undefined;
  readonly nutrientCodes: readonly string[];
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
}

export interface IngredientCursor {
  readonly nameKey: string;
  readonly id: string;
}

export interface IngredientSearchInput {
  readonly q?: string | undefined;
  readonly category?: string | undefined;
  readonly allergen?: string | undefined;
  readonly dietType?: string | undefined;
  readonly includeArchived: boolean;
  readonly limit: number;
  readonly cursor?: IngredientCursor | undefined;
}

export interface IngredientPage {
  readonly records: readonly IngredientRecord[];
  readonly nextCursor: string | null;
}
