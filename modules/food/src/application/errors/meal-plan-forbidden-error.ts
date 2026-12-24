// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanForbiddenError extends Error {
  constructor() {
    super("You can only view the meal plan of this family.");
    this.name = "MealPlanForbiddenError";
  }
}
