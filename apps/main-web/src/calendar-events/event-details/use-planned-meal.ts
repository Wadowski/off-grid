// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMealPlans } from "../../food/use-meal-plans.js";
import type { PlannedMealReference, PlannedMealState } from "./types.js";

export const usePlannedMeal = ({ itemId, date }: PlannedMealReference): PlannedMealState => {
  const { plans, status } = useMealPlans({ from: date, to: date });
  if (status === "loading") {
    return { status: "loading" };
  }
  const item = plans.flatMap((plan) => plan.items).find((candidate) => candidate.id === itemId);
  return { status: "ready", item };
};
