// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { MEAL_DISCOVERY_PATH } from "../../../../food/constants.js";
import { PlannerViewToggle } from "../../../../layouts/planner-view-toggle/planner-view-toggle.js";
import { WeekArrows } from "../../../../layouts/week-arrows/week-arrows.js";
import {
  buttonLabelStyle,
  headerActionsStyle,
  headerStackStyle,
  headerStyle,
  headerTitleRowStyle,
} from "./styles.js";
import type { PlannerHeaderProps } from "./types.js";

export const PlannerHeader = ({
  wide,
  from,
  to,
  date,
  onStep,
  onToday,
  onAdd,
}: PlannerHeaderProps) => {
  const todayButton = (
    <Button variant="secondary" size="small" onClick={onToday}>
      <span style={buttonLabelStyle}>
        <Text variant="action" element="span" textId="food.planner.today" />
      </span>
    </Button>
  );
  const findMealsButton = (
    <Button
      as={Link}
      to={MEAL_DISCOVERY_PATH}
      variant="secondary"
      size="small"
      data-testid="planner-find-meals"
    >
      <span style={buttonLabelStyle}>
        <MaterialIcon name="search" size="1.125rem" color="currentColor" />
        <Text variant="action" element="span" textId="food.planner.findMeals" />
      </span>
    </Button>
  );

  return wide ? (
    <div style={headerStyle}>
      <div>
        <div style={headerTitleRowStyle}>
          <Text variant="heading" textId="food.planner.heading" />
          <PlannerViewToggle view="plan" date={date} wide={wide} />
        </div>
        <WeekArrows from={from} to={to} spread={false} onStep={onStep} />
      </div>
      <div style={headerActionsStyle}>
        {todayButton}
        {findMealsButton}
        <Button size="small" onClick={onAdd} data-testid="planner-add">
          <span style={buttonLabelStyle}>
            <MaterialIcon name="add" size="1.125rem" color="currentColor" />
            <Text variant="action" element="span" textId="food.planner.addMeal" />
          </span>
        </Button>
      </div>
    </div>
  ) : (
    <div style={headerStackStyle}>
      <div style={headerStyle}>
        <Text variant="heading" textId="food.planner.heading" />
        <div style={headerActionsStyle}>
          {findMealsButton}
          {todayButton}
        </div>
      </div>
      <PlannerViewToggle view="plan" date={date} wide={wide} />
      <WeekArrows from={from} to={to} spread onStep={onStep} />
    </div>
  );
};
