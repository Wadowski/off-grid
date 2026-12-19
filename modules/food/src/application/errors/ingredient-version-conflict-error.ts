// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class IngredientVersionConflictError extends Error {
  readonly currentVersion: number;

  constructor(currentVersion: number) {
    super("The ingredient version does not match.");
    this.name = "IngredientVersionConflictError";
    this.currentVersion = currentVersion;
  }
}
