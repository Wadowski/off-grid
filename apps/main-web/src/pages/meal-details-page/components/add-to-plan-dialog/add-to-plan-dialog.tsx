// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, Select, Text, TextField } from "@offgrid/ui";
import { useId, useState } from "react";
import { PLANNER_FOOD_TYPES } from "../../../../food/constants.js";
import { addMealPlanItem } from "../../../../food/food-api.js";
import { toPlanDate } from "../../../../food/meal-plan-week.js";
import type { PlanFoodType } from "../../../../food/types.js";
import {
  addToPlanActionsStyle,
  addToPlanDialogStyle,
  addToPlanFieldStyle,
  addToPlanHeadingStyle,
} from "./styles.js";
import type { AddToPlanDialogProps } from "./types.js";

export const AddToPlanDialog = ({ mealId, onCancel, onAdded }: AddToPlanDialogProps) => {
  const foodTypeId = useId();
  const [date, setDate] = useState(() => toPlanDate(new Date()));
  const [foodType, setFoodType] = useState<PlanFoodType>("breakfast");
  const [adding, setAdding] = useState(false);
  const [failed, setFailed] = useState(false);

  const chooseFoodType = (value: string) => {
    const chosen = PLANNER_FOOD_TYPES.find((type) => type === value);
    if (chosen !== undefined) {
      setFoodType(chosen);
    }
  };

  const add = async () => {
    setAdding(true);
    setFailed(false);
    try {
      await addMealPlanItem(date, { mealId, foodType });
      onAdded(date);
    } catch {
      setFailed(true);
      setAdding(false);
    }
  };

  return (
    <Dialog
      labelledBy="meal-add-to-plan-heading"
      onClose={onCancel}
      placement="center"
      style={addToPlanDialogStyle}
      testId="meal-add-to-plan-dialog"
    >
      <h2 id="meal-add-to-plan-heading" style={addToPlanHeadingStyle}>
        <Text variant="subheading" element="span" textId="food.addToPlan.heading" />
      </h2>
      <TextField
        type="date"
        label={<Text variant="label" textId="food.addToPlan.date" />}
        value={date}
        onChange={(event) => setDate(event.target.value)}
        data-testid="meal-add-to-plan-date"
      />
      <div style={addToPlanFieldStyle}>
        <label htmlFor={foodTypeId}>
          <Text variant="label" textId="food.addToPlan.mealType" />
        </label>
        <Select
          id={foodTypeId}
          labelTextId="food.addToPlan.mealType"
          value={foodType}
          onChange={(event) => chooseFoodType(event.target.value)}
          options={PLANNER_FOOD_TYPES.map((type) => ({
            value: type,
            labelTextId: `food.planner.foodTypes.${type}`,
          }))}
          data-testid="meal-add-to-plan-type"
        />
      </div>
      {failed ? <Text variant="error" role="alert" textId="food.addToPlan.dialogFailed" /> : null}
      <div style={addToPlanActionsStyle}>
        <Button variant="ghost" onClick={onCancel} data-testid="meal-add-to-plan-cancel">
          <Text variant="action" textId="food.addToPlan.cancel" />
        </Button>
        <Button
          variant="primary"
          disabled={date === "" || adding}
          onClick={() => void add()}
          data-testid="meal-add-to-plan-confirm"
        >
          <Text variant="action" textId="food.addToPlan.confirm" />
        </Button>
      </div>
    </Dialog>
  );
};
