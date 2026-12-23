// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { microAmountStyle, microRowStyle, nutrientMutedStyle } from "../../styles.js";
import type { NutrientProps } from "../../types.js";

export const MicroRow = ({ nutrient }: NutrientProps) => (
  <li
    className="og-divided-row"
    style={microRowStyle}
    data-testid={`meal-nutrient-${nutrient.code}`}
  >
    <Text variant="body" element="span" value={nutrient.name} />
    <span style={microAmountStyle}>
      {nutrient.partial ? (
        <Text variant="caption" style={nutrientMutedStyle} textId="food.mealDetails.partial" />
      ) : null}
      <Text variant="label" value={nutrient.amountLabel} />
    </span>
  </li>
);
