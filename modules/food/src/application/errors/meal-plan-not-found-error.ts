// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanNotFoundError extends Error {
  constructor() {
    super("The plan does not exist for this date.");
    this.name = "MealPlanNotFoundError";
  }
}
