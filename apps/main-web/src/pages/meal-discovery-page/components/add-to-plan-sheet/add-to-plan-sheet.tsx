// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_PLAN_DEFAULT_START_TIMES } from "@offgrid/contracts";
import { Button, ChoiceChips, Dialog, Text, TextField } from "@offgrid/ui";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addMealPlanItem } from "../../../../food/food-api.js";
import { ADD_TO_PLAN_DATE_CHOICES, PLANNER_FOOD_TYPES } from "../../../../food/constants.js";
import { isPlanEntryComplete } from "../../../../food/is-plan-entry-complete.js";
import { toPlanDate } from "../../../../food/meal-plan-week.js";
import type { PlanFoodType } from "../../../../food/types.js";
import { useIsNarrow } from "../../../../media/use-is-narrow.js";
import { useToast } from "../../../../toasts/use-toast.js";
import { toDateChoices } from "./to-date-choices.js";
import {
  addToPlanActionsStyle,
  addToPlanDialogStyle,
  addToPlanFieldsStyle,
  addToPlanGroupStyle,
  addToPlanLegendStyle,
  addToPlanMealStyle,
  addToPlanSheetStyle,
} from "./styles.js";
import type { AddToPlanSheetProps } from "./types.js";

export const AddToPlanSheet = ({ card, onClose }: AddToPlanSheetProps) => {
  const navigate = useNavigate();
  const narrow = useIsNarrow();
  const { showToast } = useToast();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const today = toPlanDate(new Date());
  const [date, setDate] = useState(today);
  const [foodType, setFoodType] = useState<PlanFoodType>("dinner");
  const [chosenStartTime, setChosenStartTime] = useState<string | undefined>(undefined);
  const [servings, setServings] = useState(String(card.servings));
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const startTime = chosenStartTime ?? FOOD_PLAN_DEFAULT_START_TIMES[foodType];
  const energy = card.energy;
  const close = () => dialogRef.current?.close();
  const incomplete = !isPlanEntryComplete({ date, startTime, servings });

  const save = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await addMealPlanItem(date, {
        mealId: card.mealId,
        versionNumber: card.versionNumber,
        foodType,
        startTime,
        servings: Number(servings),
      });
      showToast({
        tone: "success",
        textId: "food.addToPlan.added",
        action: {
          textId: "food.addToPlan.openPlanner",
          onAction: () => navigate(`/meals/planner?date=${date}`),
        },
      });
      close();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy="add-to-plan-heading"
      onClose={onClose}
      placement={narrow ? "sheet" : "center"}
      style={narrow ? addToPlanSheetStyle : addToPlanDialogStyle}
      testId="add-to-plan-sheet"
    >
      <div id="add-to-plan-heading">
        <Text variant="subheading" textId="food.addToPlan.heading" />
      </div>
      <div style={addToPlanMealStyle}>
        <Text variant="label" value={card.title} />
        {energy === undefined ? (
          <Text
            variant="caption"
            textId="food.addToPlan.version"
            values={{ version: card.versionNumber }}
          />
        ) : (
          <Text
            variant="caption"
            textId="food.addToPlan.versionWithEnergy"
            values={{
              version: card.versionNumber,
              energy: Math.round(energy.amountPerServing),
            }}
          />
        )}
      </div>
      <fieldset style={addToPlanGroupStyle}>
        <legend style={addToPlanLegendStyle}>
          <Text variant="label" textId="food.addToPlan.date" />
        </legend>
        <ChoiceChips
          choices={toDateChoices(today, ADD_TO_PLAN_DATE_CHOICES)}
          selected={[date]}
          onToggle={setDate}
        />
        <TextField
          type="date"
          data-testid="add-to-plan-date"
          label={<Text variant="label" textId="food.addToPlan.otherDate" />}
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </fieldset>
      <fieldset style={addToPlanGroupStyle}>
        <legend style={addToPlanLegendStyle}>
          <Text variant="label" textId="food.addToPlan.foodType" />
        </legend>
        <ChoiceChips
          choices={PLANNER_FOOD_TYPES.map((type) => ({
            code: type,
            textId: `food.planner.foodTypes.${type}`,
          }))}
          selected={[foodType]}
          onToggle={(code) => setFoodType(code as PlanFoodType)}
        />
      </fieldset>
      <div style={addToPlanFieldsStyle}>
        <TextField
          type="time"
          data-testid="add-to-plan-time"
          label={<Text variant="label" textId="food.addToPlan.startTime" />}
          value={startTime}
          onChange={(event) => setChosenStartTime(event.target.value)}
        />
        <TextField
          type="number"
          data-testid="add-to-plan-servings"
          min={1}
          max={1000}
          label={<Text variant="label" textId="food.addToPlan.servings" />}
          value={servings}
          onChange={(event) => setServings(event.target.value)}
        />
      </div>
      {failed ? <Text variant="error" role="alert" textId="food.addToPlan.failed" /> : null}
      <div style={addToPlanActionsStyle}>
        <Button
          variant="secondary"
          fullWidth={narrow}
          onClick={close}
          data-testid="add-to-plan-cancel"
        >
          <Text variant="action" textId="food.addToPlan.cancel" />
        </Button>
        <Button
          fullWidth={narrow}
          disabled={incomplete}
          state={saving ? "loading" : "idle"}
          onClick={() => void save()}
          data-testid="add-to-plan-save"
        >
          <Text variant="action" textId="food.addToPlan.save" />
        </Button>
      </div>
    </Dialog>
  );
};
