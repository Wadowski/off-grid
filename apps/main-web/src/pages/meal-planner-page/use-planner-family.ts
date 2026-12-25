// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMealPlanScopeFilter } from "@offgrid/contracts";
import { useState } from "react";
import { useMealPlanMembers } from "../../food/use-meal-plan-members.js";
import { useSession } from "../../session/use-session.js";
import type { PlannerFamily } from "./types.js";

export const usePlannerFamily = (): PlannerFamily => {
  const session = useSession();
  const familyId = session.status === "signedIn" ? session.activeFamilyId : null;
  const userId = session.status === "signedIn" ? session.user.id : "";
  const [chosenScope, setScope] = useState<FoodMealPlanScopeFilter>("all");
  const { members, status, reload } = useMealPlanMembers(familyId);

  return {
    familyId,
    userId,
    members,
    membersStatus: status,
    reloadMembers: reload,
    scope: familyId === null ? "all" : chosenScope,
    setScope,
    myAccess: members.find((member) => member.userId === userId)?.access,
  };
};
