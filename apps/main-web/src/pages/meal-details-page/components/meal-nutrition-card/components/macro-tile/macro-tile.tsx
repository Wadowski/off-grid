// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { macroTileStyle, nutrientMutedStyle } from "../../styles.js";
import type { NutrientProps } from "../../types.js";

export const MacroTile = ({ nutrient }: NutrientProps) => (
  <li style={macroTileStyle} data-testid={`meal-nutrient-${nutrient.code}`}>
    <Text variant="subheading" element="span" value={nutrient.amountLabel} />
    {nutrient.energy ? (
      <Text variant="label" style={nutrientMutedStyle} textId="food.mealDetails.kcal" />
    ) : (
      <Text variant="label" style={nutrientMutedStyle} value={nutrient.name} />
    )}
    {nutrient.partial ? (
      <Text variant="caption" style={nutrientMutedStyle} textId="food.mealDetails.partial" />
    ) : null}
  </li>
);
