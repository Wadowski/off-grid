// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class MealPlanAssigneeUnknownError extends Error {
  constructor() {
    super("An assignee is not a member of the family.");
    this.name = "MealPlanAssigneeUnknownError";
  }
}
