// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealVersionContent } from "../src/types.js";

export const buildMealContent = (
  ingredientId: string,
  overrides: Partial<MealVersionContent> = {},
): MealVersionContent => ({
  title: "Porridge",
  description: "Warm oats",
  servings: 2,
  prepMinutes: 5,
  cookMinutes: 10,
  difficulty: "easy",
  coverFileId: null,
  ingredients: [{ ingredientId, quantity: 50, note: "rolled", optional: false }],
  steps: [],
  images: [],
  translations: { pl: { title: "Owsianka", description: null } },
  ...overrides,
});
