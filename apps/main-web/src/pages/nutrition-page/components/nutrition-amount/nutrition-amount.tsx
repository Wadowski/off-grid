// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, VisuallyHidden } from "@offgrid/ui";
import type { NutritionAmountTextProps } from "../../types.js";
import { inheritTypeStyle } from "./styles.js";

export const NutritionAmountText = ({ amount }: NutritionAmountTextProps) => {
  if (amount.text === undefined) {
    return (
      <Text
        variant="body"
        element="span"
        textId="food.nutrition.unknown"
        style={inheritTypeStyle}
      />
    );
  }
  return (
    <>
      <Text variant="body" element="span" value={amount.text} style={inheritTypeStyle} />
      {amount.partial ? (
        <>
          <span aria-hidden="true">*</span>
          <VisuallyHidden>
            <Text variant="body" element="span" textId="food.planner.partial" />
          </VisuallyHidden>
        </>
      ) : null}
    </>
  );
};
