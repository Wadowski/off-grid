// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealStepPrep } from "@offgrid/ui";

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
  readonly ingredients: readonly MealDetailIngredient[];
  readonly steps: readonly MealDetailStep[];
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
