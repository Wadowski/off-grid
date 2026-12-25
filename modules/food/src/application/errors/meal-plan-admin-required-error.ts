// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanAdminRequiredError extends Error {
  constructor() {
    super("Only a family admin can change who can view or edit the meal plan.");
    this.name = "MealPlanAdminRequiredError";
  }
}
