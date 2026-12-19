// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class IngredientForbiddenError extends Error {
  constructor() {
    super("Only the creator of the ingredient may change it.");
    this.name = "IngredientForbiddenError";
  }
}
