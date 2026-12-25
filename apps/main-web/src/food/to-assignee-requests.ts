// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealPlanAssigneeInputsSchema } from "@offgrid/contracts";
import type { AssigneeRequest, AssigneeSelection } from "./types.js";

export const toAssigneeRequests = (selection: AssigneeSelection): AssigneeRequest[] | undefined => {
  const parsed = foodMealPlanAssigneeInputsSchema.safeParse(
    Object.entries(selection).map(([userId, servings]) =>
      servings.trim() === "" ? { userId } : { userId, servings: Number(servings) },
    ),
  );
  return parsed.success ? (parsed.data as AssigneeRequest[]) : undefined;
};
