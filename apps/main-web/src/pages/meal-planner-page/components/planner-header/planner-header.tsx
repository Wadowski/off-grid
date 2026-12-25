// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { MEAL_DISCOVERY_PATH } from "../../../../food/constants.js";
import { PlannerViewToggle } from "../../../../layouts/planner-view-toggle/planner-view-toggle.js";
import { WeekArrows } from "../../../../layouts/week-arrows/week-arrows.js";
import { PlanScopeFilter } from "../plan-scope-filter/plan-scope-filter.js";
import {
  buttonLabelStyle,
  headerActionsStyle,
  headerStackStyle,
  headerStyle,
  headerTitleRowStyle,
  totalsNoteStyle,
} from "./styles.js";
import type { PlannerHeaderProps } from "./types.js";

export const PlannerHeader = ({
  wide,
  from,
  to,
  date,
  addAllowed,
  scopeFilter,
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

  const actions = (
    <div style={headerActionsStyle}>
      {todayButton}
      {findMealsButton}
      {addAllowed ? (
        <Button size="small" onClick={onAdd} data-testid="planner-add">
          <span style={buttonLabelStyle}>
            <MaterialIcon name="add" size="1.125rem" color="currentColor" />
            <Text variant="action" element="span" textId="food.planner.addMeal" />
          </span>
        </Button>
      ) : null}
    </div>
  );
  const heading = <Text variant="heading" textId="food.planner.heading" />;
  const viewToggle = <PlannerViewToggle view="plan" date={date} wide={wide} />;
  const arrows = <WeekArrows from={from} to={to} spread={!wide} onStep={onStep} />;

  if (!wide) {
    return (
      <div style={headerStackStyle}>
        <div style={headerStyle}>
          {heading}
          <div style={headerActionsStyle}>
            {findMealsButton}
            {todayButton}
          </div>
        </div>
        {viewToggle}
        {arrows}
        {scopeFilter === undefined ? null : <PlanScopeFilter {...scopeFilter} />}
      </div>
    );
  }
  const title = (
    <div style={headerTitleRowStyle}>
      {heading}
      {viewToggle}
    </div>
  );
  if (scopeFilter === undefined) {
    return (
      <div style={headerStyle}>
        <div>
          {title}
          {arrows}
        </div>
        {actions}
      </div>
    );
  }
  return (
    <div style={headerStackStyle}>
      <div style={headerStyle}>
        {title}
        {actions}
      </div>
      <div style={headerStyle}>
        {arrows}
        <Text
          variant="status"
          element="span"
          style={totalsNoteStyle}
          textId="food.planner.totalsNote"
        />
        <PlanScopeFilter {...scopeFilter} />
      </div>
    </div>
  );
};
