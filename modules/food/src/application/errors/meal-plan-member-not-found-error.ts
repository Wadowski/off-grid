// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanMemberNotFoundError extends Error {
  constructor() {
    super("The person is not a member of the family.");
    this.name = "MealPlanMemberNotFoundError";
  }
}
