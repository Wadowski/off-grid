// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { PLANNER_PATH } from "../../../../food/constants.js";
import { noMealsContentStyle, noMealsLinkStyle } from "./styles.js";
import type { NoMealsCardProps } from "./types.js";

export const NoMealsCard = ({ name, date }: NoMealsCardProps) => {
  return (
    <Card variant="outlined" testId="nutrition-no-meals">
      <div style={noMealsContentStyle}>
        <MaterialIcon name="restaurant" size="2rem" color={cssVar("color-muted")} />
        {name === undefined ? (
          <Text variant="body" textId="food.nutrition.noMealsUnnamed" />
        ) : (
          <Text variant="body" textId="food.nutrition.noMeals" values={{ name }} />
        )}
        <Link to={`${PLANNER_PATH}?date=${date}`} className="og-focusable" style={noMealsLinkStyle}>
          <Text variant="link" element="span" textId="food.nutrition.openPlan" />
        </Link>
      </div>
    </Card>
  );
};
