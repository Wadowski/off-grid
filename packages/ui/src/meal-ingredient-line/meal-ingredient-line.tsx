// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../button/button.js";
import { Text } from "../text/text.js";
import type { MealIngredientLineProps } from "./types.js";

export const MealIngredientLine = ({
  name,
  quantityLabel,
  unitLabel,
  onRemove,
}: MealIngredientLineProps) => (
  <li style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
    <Text variant="body" value={name} />
    <Text variant="caption" value={`${quantityLabel} ${unitLabel}`} />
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
