// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, Select, Text } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { MealPlanItemMove, PlanFoodType } from "../../../food/types.js";

import type { MovePlannedMealDialogProps } from "../types.js";
import { plannerDialogActionsStyle, plannerDialogStyle, plannerFieldStyle } from "../styles.js";
import { PLANNER_FOOD_TYPES } from "../../../food/constants.js";

export const MovePlannedMealDialog = ({ item, onCancel, onSave }: MovePlannedMealDialogProps) => {
  const { t } = useTranslation();
  const [foodType, setFoodType] = useState<PlanFoodType>(item.foodType);
  const [date, setDate] = useState(item.date);
  const changed: MealPlanItemMove = {
    ...(foodType !== item.foodType ? { foodType } : {}),
    ...(date !== item.date ? { date } : {}),
  };
  const hasChange = Object.keys(changed).length > 0;

  return (
    <Dialog
      labelledBy="planner-move-heading"
      onClose={onCancel}
      placement="center"
      style={plannerDialogStyle}
      testId="planner-move-dialog"
    >
      <div id="planner-move-heading">
        <Text variant="subheading" textId="food.planner.actions.move" />
      </div>
      <div style={plannerFieldStyle}>
        <Select
          labelTextId="food.planner.moveToFoodType"
          value={foodType}
          onChange={(event) => setFoodType(event.target.value as PlanFoodType)}
          options={PLANNER_FOOD_TYPES.map((type) => ({
            value: type,
            label: t(`food.planner.foodTypes.${type}`),
          }))}
        />
      </div>
      <div style={plannerFieldStyle}>
        <label style={{ display: "grid", gap: 4 }}>
          <Text variant="body" textId="food.planner.moveToDay" />
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            data-testid="planner-move-date"
            style={{ padding: "0.5rem", font: "inherit" }}
          />
        </label>
      </div>
      <div style={plannerDialogActionsStyle}>
        <Button variant="ghost" onClick={onCancel}>
          <Text variant="action" textId="food.planner.cancel" />
        </Button>
        <Button variant="primary" disabled={!hasChange} onClick={() => onSave(changed)}>
          <Text variant="action" textId="food.planner.save" />
        </Button>
      </div>
    </Dialog>
  );
};
