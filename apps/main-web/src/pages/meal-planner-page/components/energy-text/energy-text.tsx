// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, VisuallyHidden } from "@offgrid/ui";
import type { EnergyTextProps } from "./types.js";

export const EnergyText = ({ amount, partial, style, testId }: EnergyTextProps) => (
  <span data-testid={testId}>
    <Text
      variant="caption"
      element="span"
      style={style}
      textId="food.planner.kcal"
      values={{ energy: `${Math.round(amount).toLocaleString()}${partial ? "*" : ""}` }}
    />
    {partial ? (
      <VisuallyHidden>
        <Text variant="caption" element="span" textId="food.planner.partial" />
      </VisuallyHidden>
    ) : null}
  </span>
);
