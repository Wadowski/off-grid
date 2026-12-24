// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ActionSheet } from "@offgrid/ui";
import { toPlannedMealActions } from "../../to-planned-meal-actions.js";
import type { PlannedMealActionsProps } from "./types.js";

export const PlannedMealActions = ({ item, onClose, ...handlers }: PlannedMealActionsProps) => (
  <ActionSheet
    title="food.planner.actions.title"
    titleValues={{ meal: item.title }}
    items={toPlannedMealActions(item, handlers)}
    onClose={onClose}
    testId="planner-actions-sheet"
    itemTestId={(action) => action.testId}
  />
);
