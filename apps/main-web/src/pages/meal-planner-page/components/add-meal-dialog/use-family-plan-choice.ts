// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { toAssigneeRequests } from "../../../../food/to-assignee-requests.js";
import type { AssigneeSelection, PlanScope } from "../../../../food/types.js";
import type { PlannerFamily } from "../../types.js";
import type { FamilyPlanChoice } from "./types.js";

export const useFamilyPlanChoice = (family: PlannerFamily | undefined): FamilyPlanChoice => {
  const [target, setTarget] = useState<PlanScope>(
    family?.scope === "family" ? "family" : "personal",
  );
  const [selection, setSelection] = useState<AssigneeSelection>({});
  const planChoice = family?.myAccess === "view" ? undefined : family;
  const chosenFamily = target === "family" ? planChoice : undefined;
  const assignees = chosenFamily === undefined ? [] : toAssigneeRequests(selection);

  return {
    planChoice,
    chosenFamily,
    target,
    setTarget,
    selection,
    choose: (userId, servings) =>
      setSelection((current) => ({
        ...Object.fromEntries(Object.entries(current).filter(([id]) => id !== userId)),
        ...(servings === undefined ? {} : { [userId]: servings }),
      })),
    assignees,
    blocked:
      chosenFamily !== undefined &&
      (chosenFamily.membersStatus !== "ready" || assignees === undefined),
  };
};
