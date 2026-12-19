// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class IngredientArchivedError extends Error {
  constructor() {
    super("The ingredient is archived and cannot be changed.");
    this.name = "IngredientArchivedError";
  }
}
