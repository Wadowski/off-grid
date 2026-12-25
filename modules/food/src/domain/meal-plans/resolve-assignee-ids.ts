// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanOwner } from "../../types.js";

export const resolveAssigneeIds = (
  owner: MealPlanOwner,
  storedIds: readonly string[],
  memberIds: readonly string[],
): string[] => {
  if (owner.familyId === null) {
    return [owner.userId];
  }
  if (storedIds.length === 0) {
    return [...memberIds];
  }
  return storedIds.filter((userId) => memberIds.includes(userId));
};
