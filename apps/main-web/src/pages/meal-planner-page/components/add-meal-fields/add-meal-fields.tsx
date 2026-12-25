// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Select, Text, TextField } from "@offgrid/ui";
import { formatPlanDate } from "../../../../food/format-plan-date.js";
import { dayFieldStyle, fullRowDayFieldStyle } from "./styles.js";
import { toFieldsStyle } from "./to-fields-style.js";
import type { AddMealFieldsProps } from "./types.js";

export const AddMealFields = ({
  narrow,
  days,
  date,
  startTime,
  servings,
  servingsShown,
  onDateChange,
  onStartTimeChange,
  onServingsChange,
}: AddMealFieldsProps) => (
  <div style={toFieldsStyle(narrow, servingsShown)}>
    <label style={narrow && servingsShown ? fullRowDayFieldStyle : dayFieldStyle}>
      <Text variant="label" element="span" textId="food.planner.day" />
      <Select
        variant="field"
        labelTextId="food.planner.day"
        data-testid="planner-add-day"
        value={date}
        onChange={(event) => onDateChange(event.target.value)}
        options={days.map((day) => ({
          value: day,
          label: formatPlanDate(day, { weekday: "short", month: "short", day: "numeric" }),
        }))}
      />
    </label>
    <TextField
      type="time"
      data-testid="planner-add-time"
      label={<Text variant="label" element="span" textId="food.planner.time" />}
      value={startTime}
      onChange={(event) => onStartTimeChange(event.target.value)}
    />
    {servingsShown ? (
      <TextField
        type="number"
        min={1}
        max={1000}
        data-testid="planner-add-servings"
        label={<Text variant="label" element="span" textId="food.planner.servings" />}
        value={servings}
        onChange={(event) => onServingsChange(event.target.value)}
      />
    ) : null}
  </div>
);
