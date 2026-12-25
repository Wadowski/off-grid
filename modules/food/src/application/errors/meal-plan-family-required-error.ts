// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanFamilyRequiredError extends Error {
  constructor() {
    super("This needs an active family.");
    this.name = "MealPlanFamilyRequiredError";
  }
}
