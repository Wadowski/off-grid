// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealArchivedError extends Error {
  constructor() {
    super("The meal is archived and cannot get a new version.");
    this.name = "MealArchivedError";
  }
}
