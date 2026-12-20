// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanRaceError extends Error {
  constructor() {
    super("A plan for this date was created at the same time. Try again.");
    this.name = "MealPlanRaceError";
  }
}
