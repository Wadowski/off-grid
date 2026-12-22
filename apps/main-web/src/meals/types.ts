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
