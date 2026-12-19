// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealIngredientUnusableError extends Error {
  constructor() {
    super("An ingredient of the meal does not exist or is archived.");
    this.name = "MealIngredientUnusableError";
  }
}
