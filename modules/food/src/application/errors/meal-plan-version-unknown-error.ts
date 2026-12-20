// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanVersionUnknownError extends Error {
  constructor() {
    super("The meal has no version with that number.");
    this.name = "MealPlanVersionUnknownError";
  }
}
