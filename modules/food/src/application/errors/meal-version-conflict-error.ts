// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealVersionConflictError extends Error {
  readonly currentVersion: number;

  constructor(currentVersion: number) {
    super("The meal version does not match.");
    this.name = "MealVersionConflictError";
    this.currentVersion = currentVersion;
  }
}
