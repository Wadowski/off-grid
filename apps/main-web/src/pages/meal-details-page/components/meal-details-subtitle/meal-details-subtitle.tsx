// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import type { MealDetailsSubtitleProps } from "./types.js";

export const MealDetailsSubtitle = ({ details }: MealDetailsSubtitleProps) => (
  <>
    {details.description === undefined ? null : (
      <>
        <Text variant="body" element="span" value={details.description} />{" "}
      </>
    )}
    <Text
      variant="body"
      element="span"
      textId="food.mealDetails.servings"
      values={{ count: details.servings }}
    />
  </>
);
