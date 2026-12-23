// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import type { MealDetailsActionsProps } from "./types.js";

export const MealDetailsActions = ({ onEdit, onAddToPlan }: MealDetailsActionsProps) => (
  <>
    <Button variant="secondary" onClick={onEdit} data-testid="meal-details-edit">
      <MaterialIcon name="edit" size="1.125rem" color="currentColor" />
      <Text variant="label" textId="food.mealDetails.edit" />
    </Button>
    <Button variant="primary" onClick={onAddToPlan} data-testid="meal-details-add-to-plan">
      <MaterialIcon name="add" size="1.125rem" color="currentColor" />
      <Text variant="label" textId="food.mealDetails.addToPlan" />
    </Button>
  </>
);
