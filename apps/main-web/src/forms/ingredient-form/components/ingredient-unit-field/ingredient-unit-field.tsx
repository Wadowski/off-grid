// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SegmentedControl, Text } from "@offgrid/ui";
import { UNIT_CHOICE_TEXT_IDS } from "../../../../food/unit-choice-text-ids.js";
import { unitFieldStyle } from "./styles.js";
import type { IngredientUnitFieldProps } from "./types.js";

export const IngredientUnitField = ({ value, locked, onChange }: IngredientUnitFieldProps) => {
  const choice = UNIT_CHOICE_TEXT_IDS[value];
  if (locked) {
    return (
      <div style={unitFieldStyle} data-testid="ingredient-unit-locked">
        <Text variant="label" textId="food.ingredients.form.unit" />
        <Text variant="body" textId={choice.label} />
        <Text variant="caption" textId={choice.basis} />
      </div>
    );
  }
  return (
    <div style={unitFieldStyle} data-testid="ingredient-unit-field">
      <SegmentedControl
        labelTextId="food.ingredients.form.unit"
        value={value}
        onChange={onChange}
        options={(["weight", "volume", "piece"] as const).map((unit) => ({
          value: unit,
          labelTextId: UNIT_CHOICE_TEXT_IDS[unit].label,
        }))}
      />
      <Text variant="caption" textId={choice.basis} />
    </div>
  );
};
