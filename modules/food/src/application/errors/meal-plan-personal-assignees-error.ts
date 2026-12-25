// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanPersonalAssigneesError extends Error {
  constructor() {
    super("A personal item has only its owner.");
    this.name = "MealPlanPersonalAssigneesError";
  }
}
