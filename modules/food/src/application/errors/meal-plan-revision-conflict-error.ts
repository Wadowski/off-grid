// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanRevisionConflictError extends Error {
  readonly currentVersion: number;

  constructor(currentVersion: number) {
    super("The plan or item has changed since the request was based on it.");
    this.name = "MealPlanRevisionConflictError";
    this.currentVersion = currentVersion;
  }
}
