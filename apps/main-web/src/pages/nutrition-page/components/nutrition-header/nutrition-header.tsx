// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { PlannerViewToggle } from "../../../../layouts/planner-view-toggle/planner-view-toggle.js";
import {
  nutritionHeaderStackStyle,
  nutritionHeaderStyle,
  nutritionTitleRowStyle,
  nutritionTodayStyle,
} from "./styles.js";
import type { NutritionHeaderProps } from "./types.js";

export const NutritionHeader = ({ wide, date, onToday }: NutritionHeaderProps) => {
  const heading = <Text variant="heading" textId="food.planner.heading" />;
  const toggle = <PlannerViewToggle view="nutrition" date={date} wide={wide} />;
  const todayButton = (
    <Button variant="secondary" size="small" onClick={onToday} data-testid="nutrition-today">
      <span style={nutritionTodayStyle}>
        <Text variant="action" element="span" textId="food.planner.today" />
      </span>
    </Button>
  );

  return wide ? (
    <div style={nutritionHeaderStyle}>
      <div style={nutritionTitleRowStyle}>
        {heading}
        {toggle}
      </div>
      {todayButton}
    </div>
  ) : (
    <div style={nutritionHeaderStackStyle}>
      <div style={nutritionHeaderStyle}>
        {heading}
        {todayButton}
      </div>
      {toggle}
    </div>
  );
};
