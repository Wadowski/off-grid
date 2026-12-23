// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../text/text.js";
import { mealIngredientLineStyle, mealIngredientQuantityStyle } from "./styles.js";
import type { MealIngredientLineProps } from "./types.js";

export const MealIngredientLine = ({ name, quantityLabel, unitLabel }: MealIngredientLineProps) => (
  <li className="og-divided-row" style={mealIngredientLineStyle}>
    <Text variant="body" value={name} />
    <Text
      variant="label"
      style={mealIngredientQuantityStyle}
      value={`${quantityLabel} ${unitLabel}`}
    />
  </li>
);
