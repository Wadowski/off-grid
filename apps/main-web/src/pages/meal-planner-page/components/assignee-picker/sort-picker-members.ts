// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanMember } from "../../../../food/types.js";

export const sortPickerMembers = (
  members: readonly MealPlanMember[],
  userId: string,
): MealPlanMember[] =>
  [...members].sort(
    (first, second) =>
      Number(second.userId === userId) - Number(first.userId === userId) ||
      Number(first.displayName === null) - Number(second.displayName === null) ||
      (first.displayName ?? "").localeCompare(second.displayName ?? ""),
  );
