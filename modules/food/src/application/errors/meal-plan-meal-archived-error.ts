// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanMealArchivedError extends Error {
  constructor() {
    super("An archived meal cannot be planned or switched to.");
    this.name = "MealPlanMealArchivedError";
  }
}
