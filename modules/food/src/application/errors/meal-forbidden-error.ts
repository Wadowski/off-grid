// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealForbiddenError extends Error {
  constructor() {
    super("Only the creator of the meal may change it.");
    this.name = "MealForbiddenError";
  }
}
