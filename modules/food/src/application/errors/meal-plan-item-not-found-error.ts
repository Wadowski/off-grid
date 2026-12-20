// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanItemNotFoundError extends Error {
  constructor() {
    super("The item does not exist in the plan for this date.");
    this.name = "MealPlanItemNotFoundError";
  }
}
