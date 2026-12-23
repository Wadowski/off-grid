// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../button/button.js";
import { Text } from "../text/text.js";
import { mealIngredientLineStyle, mealIngredientQuantityStyle } from "./styles.js";
import type { MealIngredientLineProps } from "./types.js";

export const MealIngredientLine = ({
  name,
  quantityLabel,
  unitLabel,
  onRemove,
}: MealIngredientLineProps) => (
  <li className="og-divided-row" style={mealIngredientLineStyle}>
    <Text variant="body" value={name} />
    <Text
      variant="label"
      style={mealIngredientQuantityStyle}
      value={`${quantityLabel} ${unitLabel}`}
    />
    {onRemove === undefined ? null : (
      <Button
        variant="ghost"
        size="small"
        onClick={onRemove}
        ariaLabelTextId="food.mealIngredientLine.removeLabel"
      >
        <Text variant="action" textId="food.mealIngredientLine.remove" />
      </Button>
    )}
  </li>
);
