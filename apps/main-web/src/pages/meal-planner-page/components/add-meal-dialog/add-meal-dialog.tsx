// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_PLAN_DEFAULT_START_TIMES } from "@offgrid/contracts";
import { Button, Dialog, MaterialIcon, SegmentedControl, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { isPlanEntryComplete } from "../../../../food/is-plan-entry-complete.js";
import { toAssigneeRequests } from "../../../../food/to-assignee-requests.js";
import type {
  AssigneeSelection,
  PlanFoodType,
  PlanScope,
  PlannerMeal,
} from "../../../../food/types.js";
import { usePlannerMeals } from "../../../../food/use-planner-meals.js";
import { useIsNarrow } from "../../../../media/use-is-narrow.js";
import {
  plannerDialogBodyStyle,
  plannerDialogStyle,
  plannerSheetBodyStyle,
} from "../../dialog-styles.js";
import { PLANNER_FOOD_TYPES } from "../../../../food/constants.js";
import { useDialogSubmit } from "../../use-dialog-submit.js";
import { AddMealFields } from "../add-meal-fields/add-meal-fields.js";
import { AssigneePicker } from "../assignee-picker/assignee-picker.js";
import { DialogActions } from "../dialog-actions/dialog-actions.js";
import { MealPicker } from "../meal-picker/meal-picker.js";
import { titleRowStyle } from "./styles.js";
import type { AddMealDialogProps } from "./types.js";

export const AddMealDialog = ({
  days,
  initialDate,
  initialFoodType,
  family,
  onClose,
  onAdd,
}: AddMealDialogProps) => {
  const narrow = useIsNarrow();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [foodType, setFoodType] = useState<PlanFoodType>(initialFoodType);
  const [date, setDate] = useState(initialDate);
  const [query, setQuery] = useState("");
  const [meal, setMeal] = useState<PlannerMeal | undefined>(undefined);
  const [chosenStartTime, setChosenStartTime] = useState<string | undefined>(undefined);
  const [chosenServings, setChosenServings] = useState<string | undefined>(undefined);
  const [target, setTarget] = useState<PlanScope>(
    family?.scope === "family" ? "family" : "personal",
  );
  const [selection, setSelection] = useState<AssigneeSelection>({});
  const library = usePlannerMeals(query);
  const mealId = meal?.id ?? "";
  const startTime = chosenStartTime ?? FOOD_PLAN_DEFAULT_START_TIMES[foodType];
  const servings = chosenServings ?? String(meal?.servings ?? 1);
  const close = () => dialogRef.current?.close();
  const planChoice = family?.myAccess === "view" ? undefined : family;
  const forFamily = planChoice !== undefined && target === "family";
  const assignees = forFamily ? toAssigneeRequests(selection) : [];
  const incomplete =
    meal === undefined ||
    !isPlanEntryComplete({ date, startTime, servings: forFamily ? "1" : servings }) ||
    (forFamily && (planChoice.membersStatus !== "ready" || assignees === undefined));
  const entry = { date, foodType, mealId, startTime };
  const { saving, failed, send } = useDialogSubmit(
    () =>
      onAdd(
        forFamily
          ? { ...entry, scope: "family", ...(assignees?.length ? { assignees } : {}) }
          : { ...entry, scope: "personal", servings: Number(servings) },
      ),
    close,
  );
  const choose = (userId: string, chosen: string | undefined) =>
    setSelection((current) => ({
      ...Object.fromEntries(Object.entries(current).filter(([id]) => id !== userId)),
      ...(chosen === undefined ? {} : { [userId]: chosen }),
    }));

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy="planner-add-heading"
      onClose={onClose}
      placement={narrow ? "sheet" : "center"}
      className={narrow ? "og-dialog-sheet-column" : undefined}
      style={narrow ? undefined : plannerDialogStyle}
      testId="planner-add-dialog"
    >
      <div style={narrow ? plannerSheetBodyStyle : plannerDialogBodyStyle}>
        <div style={titleRowStyle}>
          <div id="planner-add-heading">
            <Text variant="subheading" textId="food.planner.addMeal" />
          </div>
          {narrow ? null : (
            <Button
              variant="ghost"
              size="icon-small"
              ariaLabelTextId="food.planner.close"
              onClick={close}
            >
              <MaterialIcon name="close" size="1.25rem" color="currentColor" />
            </Button>
          )}
        </div>
        {planChoice === undefined ? null : (
          <SegmentedControl<PlanScope>
            labelTextId="food.planner.plan"
            value={target}
            onChange={setTarget}
            options={[
              { value: "personal", labelTextId: "food.planner.planTarget.personal" },
              { value: "family", labelTextId: "food.planner.planTarget.family" },
            ]}
          />
        )}
        <SegmentedControl<PlanFoodType>
          labelTextId="food.planner.mealType"
          value={foodType}
          onChange={setFoodType}
          options={PLANNER_FOOD_TYPES.map((type) => ({
            value: type,
            labelTextId: `food.planner.foodTypes.${type}`,
          }))}
        />
        <MealPicker
          {...library}
          query={query}
          selectedId={mealId}
          onQueryChange={setQuery}
          onSelect={(id) => setMeal(library.meals.find((candidate) => candidate.id === id))}
          onRetry={library.reload}
        />
        <AddMealFields
          narrow={narrow}
          days={days}
          date={date}
          startTime={startTime}
          servings={servings}
          servingsShown={!forFamily}
          onDateChange={setDate}
          onStartTimeChange={setChosenStartTime}
          onServingsChange={setChosenServings}
        />
        {forFamily ? (
          <AssigneePicker
            members={planChoice.members}
            status={planChoice.membersStatus}
            userId={planChoice.userId}
            selection={selection}
            onChange={choose}
            onRetry={planChoice.reloadMembers}
          />
        ) : null}
        {failed ? <Text variant="error" role="alert" textId="food.planner.addFailed" /> : null}
        <DialogActions
          narrow={narrow}
          textId="food.planner.addMeal"
          disabled={incomplete}
          saving={saving}
          testIdPrefix="planner-add"
          onCancel={close}
          onSubmit={() => void send()}
        />
      </div>
    </Dialog>
  );
};
