// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, SegmentedControl, Text, TextField } from "@offgrid/ui";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { formatPlanDate } from "../../../../food/format-plan-date.js";
import type { PlanFoodType } from "../../../../food/types.js";
import { useIsNarrow } from "../../../../media/use-is-narrow.js";
import {
  plannerDialogBodyStyle,
  plannerDialogStyle,
  plannerSheetBodyStyle,
} from "../../dialog-styles.js";
import { PLANNER_FOOD_TYPES } from "../../../../food/constants.js";
import { useDialogSubmit } from "../../use-dialog-submit.js";
import { DayPicker } from "../day-picker/day-picker.js";
import { DialogActions } from "../dialog-actions/dialog-actions.js";
import { subtitleStyle } from "./styles.js";
import type { MovePlannedMealDialogProps } from "./types.js";

export const MovePlannedMealDialog = ({
  item,
  days,
  onClose,
  onMove,
}: MovePlannedMealDialogProps) => {
  const { t } = useTranslation();
  const narrow = useIsNarrow();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [foodType, setFoodType] = useState<PlanFoodType>(item.foodType);
  const [date, setDate] = useState(item.date);
  const close = () => dialogRef.current?.close();
  const change = {
    ...(foodType === item.foodType ? {} : { foodType }),
    ...(date === item.date || date === "" ? {} : { date }),
  };
  const { saving, failed, send } = useDialogSubmit(() => onMove(change), close);

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy="planner-move-heading"
      onClose={onClose}
      placement={narrow ? "sheet" : "center"}
      className={narrow ? "og-dialog-sheet-column" : undefined}
      style={narrow ? undefined : plannerDialogStyle}
      testId="planner-move-dialog"
    >
      <div style={narrow ? plannerSheetBodyStyle : plannerDialogBodyStyle}>
        <div id="planner-move-heading">
          <Text variant="subheading" textId="food.planner.moveHeading" />
        </div>
        <Text
          variant="status"
          style={subtitleStyle}
          textId="food.planner.moveSubtitle"
          values={{
            meal: item.title,
            day: formatPlanDate(item.date, { weekday: "long" }),
            foodType: t(`food.planner.foodTypes.${item.foodType}`).toLocaleLowerCase(),
          }}
        />
        <Text variant="label" textId="food.planner.moveToDay" />
        <DayPicker days={days} selected={date} onSelect={setDate} />
        <TextField
          type="date"
          data-testid="planner-move-date"
          label={<Text variant="label" element="span" textId="food.planner.otherDate" />}
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <Text variant="label" textId="food.planner.moveToFoodType" />
        <SegmentedControl<PlanFoodType>
          labelTextId="food.planner.moveToFoodType"
          value={foodType}
          onChange={setFoodType}
          options={PLANNER_FOOD_TYPES.map((type) => ({
            value: type,
            labelTextId: `food.planner.foodTypes.${type}`,
          }))}
        />
        {failed ? <Text variant="error" role="alert" textId="food.planner.moveFailed" /> : null}
        <DialogActions
          narrow={narrow}
          textId="food.planner.save"
          disabled={Object.keys(change).length === 0}
          saving={saving}
          testIdPrefix="planner-move"
          onCancel={close}
          onSubmit={() => void send()}
        />
      </div>
    </Dialog>
  );
};
