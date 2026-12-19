// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealNotFoundError extends Error {
  constructor() {
    super("The meal does not exist.");
    this.name = "MealNotFoundError";
  }
}
