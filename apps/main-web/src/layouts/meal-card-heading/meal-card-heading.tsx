// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { mealCardHeadingStyle } from "./styles.js";
import type { MealCardHeadingProps } from "./types.js";

export const MealCardHeading = ({ id, textId }: MealCardHeadingProps) => (
  <h2 id={id} style={mealCardHeadingStyle}>
    <Text variant="brand" element="span" textId={textId} />
  </h2>
);
