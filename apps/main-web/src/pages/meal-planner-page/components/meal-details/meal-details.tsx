// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { EnergyText } from "../energy-text/energy-text.js";
import { mealDetailsStyle } from "../meal-picker/styles.js";
import type { MealDetailsProps } from "../meal-picker/types.js";

export const MealDetails = ({ meal }: MealDetailsProps) => (
  <span style={mealDetailsStyle}>
    {meal.energy === undefined ? null : (
      <EnergyText amount={meal.energy.amountPerServing} partial={meal.energy.partial} />
    )}
    {meal.energy === undefined || meal.minutes === undefined ? null : (
      <span aria-hidden="true">·</span>
    )}
    {meal.minutes === undefined ? null : (
      <Text
        variant="caption"
        element="span"
        textId="food.planner.minutes"
        values={{ count: meal.minutes }}
      />
    )}
  </span>
);
