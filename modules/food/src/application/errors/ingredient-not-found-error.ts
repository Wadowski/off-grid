// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class IngredientNotFoundError extends Error {
  constructor() {
    super("The ingredient does not exist.");
    this.name = "IngredientNotFoundError";
  }
}
