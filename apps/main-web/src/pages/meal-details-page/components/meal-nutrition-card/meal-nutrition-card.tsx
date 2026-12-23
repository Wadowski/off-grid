// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, Text } from "@offgrid/ui";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import { MacroTile } from "./components/macro-tile/macro-tile.js";
import { MealTagList } from "./components/meal-tag-list/meal-tag-list.js";
import { MicroRow } from "./components/micro-row/micro-row.js";
import { macroGridStyle, microListStyle } from "./styles.js";
import type { MealNutritionCardProps } from "./types.js";

export const MealNutritionCard = ({ nutrition }: MealNutritionCardProps) => (
  <Card variant="outlined" labelledBy="meal-nutrition-heading" testId="meal-nutrition-card">
    <MealCardHeading id="meal-nutrition-heading" textId="food.mealDetails.nutritionHeading" />
    {nutrition.macros.length + nutrition.micros.length === 0 ? (
      <Text variant="body" textId="food.mealDetails.noNutrition" />
    ) : null}
    {nutrition.macros.length === 0 ? null : (
      <ul style={macroGridStyle}>
        {nutrition.macros.map((nutrient) => (
          <MacroTile key={nutrient.code} nutrient={nutrient} />
        ))}
      </ul>
    )}
    {nutrition.micros.length === 0 ? null : (
      <ul style={microListStyle}>
        {nutrition.micros.map((nutrient) => (
          <MicroRow key={nutrient.code} nutrient={nutrient} />
        ))}
      </ul>
    )}
    {nutrition.allergens.length === 0 ? null : (
      <>
        <MealCardHeading textId="food.mealDetails.allergensHeading" />
        <MealTagList names={nutrition.allergens} tone="warn" />
      </>
    )}
    {nutrition.dietTypes.length === 0 ? null : (
      <>
        <MealCardHeading textId="food.mealDetails.dietHeading" />
        <MealTagList names={nutrition.dietTypes} tone="neutral" />
      </>
    )}
  </Card>
);
