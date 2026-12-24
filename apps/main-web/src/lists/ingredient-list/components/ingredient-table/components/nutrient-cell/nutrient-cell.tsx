// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { nutrientCellStyle } from "./styles.js";
import type { NutrientCellProps } from "./types.js";

export const NutrientCell = ({ amount, unitTextId }: NutrientCellProps) => (
  <td style={nutrientCellStyle}>
    {amount === undefined ? (
      <Text variant="status" element="span" textId="food.ingredients.list.missingValue" />
    ) : unitTextId === undefined ? (
      <Text variant="status" element="span" value={amount} />
    ) : (
      <Text variant="status" element="span" textId={unitTextId} values={{ amount }} />
    )}
  </td>
);
