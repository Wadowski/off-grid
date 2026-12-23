// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CreateFoodMealRequest, foodMealVersionNutritionSchema } from "@offgrid/contracts";
import type { components } from "@offgrid/api-client";
import type { MealStepPrep, VersionHistoryEntry } from "@offgrid/ui";
import type { DisplayUnitCode } from "@offgrid/units";
import type { z } from "zod";

export type FoodMealVersion = components["schemas"]["FoodMealVersion"];

export type FoodMealVersionNutrition = z.infer<typeof foodMealVersionNutritionSchema>;

export type MealDetailIngredient = {
  readonly ingredientId: string;
  readonly name: string;
  readonly displayQuantity: number;
  readonly displayUnitLabel: string;
};

export type MealDetailStep = {
  readonly instruction: string;
  readonly prep?: MealStepPrep;
};

export type MealDetails = {
  readonly title: string;
  readonly description?: string;
  readonly servings: number;
  readonly ingredients: readonly MealDetailIngredient[];
  readonly steps: readonly MealDetailStep[];
};

export type MealNutrientView = {
  readonly code: string;
  readonly name: string;
  readonly amountLabel: string;
  readonly energy: boolean;
  readonly partial: boolean;
};

export type MealNutritionView = {
  readonly macros: readonly MealNutrientView[];
  readonly micros: readonly MealNutrientView[];
  readonly allergens: readonly string[];
  readonly dietTypes: readonly string[];
};

export type MealDetailsPageData = {
  readonly details: MealDetails;
  readonly versions: readonly VersionHistoryEntry[];
  readonly nutrition: MealNutritionView;
};

export type MealEditorStep = MealDetailStep;

export type MealIngredientLineValues = {
  readonly ingredientId: string;
  readonly displayQuantity: number;
  readonly displayUnitCode: DisplayUnitCode;
  readonly optional: boolean;
  readonly storedQuantity?: number;
};

export type MealIngredientInput = Pick<
  CreateFoodMealRequest["ingredients"][number],
  "ingredientId" | "quantity" | "optional"
>;

export type MealEditorValues = {
  readonly title: string;
  readonly description: string;
  readonly servings: number;
  readonly ingredients: readonly MealIngredientLineValues[];
  readonly steps: readonly MealEditorStep[];
  readonly coverFileId?: string | undefined;
};

export type StoredIngredientUnit = components["schemas"]["FoodIngredient"]["unit"];

export type VersionIngredientLine = Pick<
  FoodMealVersion["ingredients"][number],
  "ingredientId" | "quantity" | "optional"
>;

export type VersionStep = Pick<
  FoodMealVersion["steps"][number],
  "instruction" | "prepLeadTimeMinutes" | "prepLabel"
>;

export type VersionForEditor = Pick<
  FoodMealVersion,
  "title" | "description" | "servings" | "coverFileId"
> & {
  readonly ingredients: readonly VersionIngredientLine[];
  readonly steps: readonly VersionStep[];
};

export type LoadedIngredientLine = MealIngredientLineValues & {
  readonly displayUnitCode: StoredIngredientUnit;
  readonly storedQuantity: number;
};

export type LoadedMealValues = Omit<MealEditorValues, "ingredients"> & {
  readonly ingredients: readonly LoadedIngredientLine[];
};

export type UntouchedIngredientLine = {
  readonly quantity: string;
  readonly unitCode: DisplayUnitCode;
  readonly storedQuantity: number;
};

export type DraftIngredientLine = {
  readonly ingredientId: string;
  readonly quantity: string;
  readonly unitCode: DisplayUnitCode;
  readonly storedUnit: StoredIngredientUnit;
  readonly optional: boolean;
  readonly loaded?: UntouchedIngredientLine;
};

export type MealDraft = {
  readonly title: string;
  readonly description: string;
  readonly servings: string;
  readonly ingredients: readonly DraftIngredientLine[];
  readonly steps: readonly MealEditorStep[];
  readonly names: ReadonlyMap<string, string>;
  readonly coverFileId?: string | undefined;
};

export type EditableMeal = {
  readonly values: LoadedMealValues;
  readonly names: ReadonlyMap<string, string>;
  readonly baseVersion: number;
  readonly owned: boolean;
};

export type MealCardNutrient = {
  readonly amountPerServing: number;
  readonly partial: boolean;
};

export type MealCard = {
  readonly mealId: string;
  readonly versionNumber: number;
  readonly title: string;
  readonly servings: number;
  readonly coverFileId: string | null;
  readonly typeNames: readonly string[];
  readonly energy: MealCardNutrient | undefined;
  readonly protein: MealCardNutrient | undefined;
  readonly carbohydrates: MealCardNutrient | undefined;
  readonly fat: MealCardNutrient | undefined;
};

export type MealNutrientCell = {
  readonly code: "energy" | "protein" | "carbohydrates" | "fat";
  readonly labelTextId:
    | "food.discovery.kcal"
    | "food.discovery.protein"
    | "food.discovery.carbs"
    | "food.discovery.fat";
  readonly amount: number | undefined;
  readonly partial: boolean;
};
