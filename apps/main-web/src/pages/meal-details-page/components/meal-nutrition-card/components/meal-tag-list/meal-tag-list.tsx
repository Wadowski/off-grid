// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag, Text } from "@offgrid/ui";
import { mealTagListStyle } from "../../styles.js";
import type { MealTagListProps } from "../../types.js";

export const MealTagList = ({ names, tone }: MealTagListProps) => (
  <div style={mealTagListStyle}>
    {names.map((name) => (
      <Tag key={name} tone={tone}>
        <Text variant="caption" value={name} />
      </Tag>
    ))}
  </div>
);
