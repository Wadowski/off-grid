// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, MealIngredientLine } from "@offgrid/ui";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import { mealIngredientsListStyle } from "./styles.js";
import type { MealIngredientsCardProps } from "./types.js";

export const MealIngredientsCard = ({ ingredients }: MealIngredientsCardProps) => (
  <Card variant="outlined" labelledBy="meal-ingredients-heading" testId="meal-ingredients-card">
    <MealCardHeading id="meal-ingredients-heading" textId="food.mealDetails.ingredientsHeading" />
    <ul style={mealIngredientsListStyle}>
      {ingredients.map((ingredient, index) => (
        <MealIngredientLine
          key={`${ingredient.ingredientId}-${index}`}
          name={ingredient.name}
          quantityLabel={String(ingredient.displayQuantity)}
          unitLabel={ingredient.displayUnitLabel}
        />
      ))}
    </ul>
  </Card>
);
