// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, Select, Text } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { PlanFoodType } from "../../../food/types.js";
import type { AddMealDialogProps } from "../types.js";
import { PLANNER_FOOD_TYPES } from "../../../food/constants.js";
import { plannerDialogActionsStyle, plannerDialogStyle, plannerFieldStyle } from "../styles.js";

export const AddMealDialog = ({ meals, onCancel, onAdd }: AddMealDialogProps) => {
  const { t } = useTranslation();
  const [foodType, setFoodType] = useState<PlanFoodType>("breakfast");
  const [mealId, setMealId] = useState("");
  return (
    <Dialog
      labelledBy="planner-add-heading"
      onClose={onCancel}
      placement="center"
      style={plannerDialogStyle}
      testId="planner-add-dialog"
    >
      <div id="planner-add-heading">
        <Text variant="subheading" textId="food.planner.addMeal" />
      </div>
      <div style={plannerFieldStyle}>
        <Select
          labelTextId="food.planner.mealType"
          value={foodType}
          onChange={(event) => setFoodType(event.target.value as PlanFoodType)}
          options={PLANNER_FOOD_TYPES.map((type) => ({
            value: type,
            label: t(`food.planner.foodTypes.${type}`),
          }))}
        />
      </div>
      <div style={plannerFieldStyle}>
        <Select
          labelTextId="food.planner.chooseMeal"
          value={mealId}
          onChange={(event) => setMealId(event.target.value)}
          options={[
            { value: "", labelTextId: "food.planner.pickMeal" },
            ...meals.map((meal) => ({ value: meal.id, label: meal.title })),
          ]}
        />
      </div>
      <div style={plannerDialogActionsStyle}>
        <Button variant="ghost" onClick={onCancel}>
          <Text variant="link" textId="food.planner.cancel" />
        </Button>
        <Button variant="primary" disabled={mealId === ""} onClick={() => onAdd(mealId, foodType)}>
          <Text variant="action" textId="food.planner.add" />
        </Button>
      </div>
    </Dialog>
  );
};
