// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, Text } from "@offgrid/ui";
import { useId } from "react";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import { Link } from "react-router-dom";
import { NutritionAmountText } from "../nutrition-amount/nutrition-amount.js";
import {
  mealEnergyStyle,
  mealRowStyle,
  mealServingsStyle,
  mealsListStyle,
  mealTitleStyle,
  mealTypeStyle,
} from "./styles.js";
import type { MealsCardProps } from "./types.js";

export const MealsCard = ({ meals, wide }: MealsCardProps) => {
  const headingId = useId();

  return (
    <Card variant="outlined" labelledBy={headingId}>
      <MealCardHeading id={headingId} textId="food.nutrition.meals" />
      <ul style={mealsListStyle}>
        {meals.map((meal) => (
          <li key={meal.itemId} style={mealRowStyle} data-testid={`nutrition-meal-${meal.itemId}`}>
            <span style={mealTypeStyle(wide)}>
              <Text
                variant="status"
                element="span"
                textId={`food.planner.foodTypes.${meal.foodType}`}
              />
            </span>
            <Link to={`/meals/${meal.mealId}`} className="og-focusable" style={mealTitleStyle}>
              <Text variant="body" element="span" value={meal.title} />
            </Link>
            <span style={mealServingsStyle}>
              <Text
                variant="status"
                element="span"
                textId="food.planner.servingCount"
                values={{ count: meal.servings }}
              />
            </span>
            <span style={mealEnergyStyle}>
              <NutritionAmountText amount={meal.energy} />
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
};
