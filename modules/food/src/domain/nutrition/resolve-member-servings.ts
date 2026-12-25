// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DEFAULT_MEMBER_SERVINGS } from "../../constants.js";
import type { MealPlanAssigneeRecord } from "../../types.js";

export const resolveMemberServings = (
  assignees: readonly MealPlanAssigneeRecord[],
  memberUserId: string,
): number =>
  assignees.find((assignee) => assignee.userId === memberUserId)?.servings ??
  DEFAULT_MEMBER_SERVINGS;
