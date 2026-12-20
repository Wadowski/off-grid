// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { UNIT_CHOICE_TEXT_IDS } from "../../../../food/unit-choice-text-ids.js";
import { unitChoiceOfStoredUnit } from "../../../../food/unit-choice-of-stored-unit.js";
import { ingredientSummaryStyle } from "./styles.js";
import type { IngredientSummaryProps } from "./types.js";

export const IngredientSummary = ({ ingredient, categories }: IngredientSummaryProps) => {
  const categoryName = categories.find(
    (category) => category.code === ingredient.categoryCode,
  )?.name;
  return (
    <div style={ingredientSummaryStyle} data-testid="ingredient-summary">
      <Text variant="heading" value={ingredient.name} />
      <Text variant="body" value={categoryName ?? ""} />
      <Text
        variant="caption"
        textId={UNIT_CHOICE_TEXT_IDS[unitChoiceOfStoredUnit(ingredient.unit)].label}
      />
    </div>
  );
};
