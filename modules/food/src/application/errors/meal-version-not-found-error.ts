// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealVersionNotFoundError extends Error {
  constructor() {
    super("The meal version does not exist.");
    this.name = "MealVersionNotFoundError";
  }
}
