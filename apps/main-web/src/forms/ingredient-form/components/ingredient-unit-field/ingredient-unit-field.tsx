// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Select, Text } from "@offgrid/ui";
import { UNIT_CHOICE_TEXT_IDS } from "../../../../food/unit-choice-text-ids.js";
import type { UnitChoice } from "../../../../food/types.js";
import { unitFieldStyle } from "./styles.js";
import type { IngredientUnitFieldProps } from "./types.js";

export const IngredientUnitField = ({ value, locked, onChange }: IngredientUnitFieldProps) => (
  <div style={unitFieldStyle} data-testid={locked ? "ingredient-unit-locked" : undefined}>
    <Text variant="label" textId="food.ingredients.form.unit" />
    <Select
      variant="field"
      data-testid="ingredient-unit-select"
      labelTextId="food.ingredients.form.unit"
      value={value}
      disabled={locked}
      onChange={(event) => onChange(event.target.value as UnitChoice)}
      options={(["weight", "volume", "piece"] as const).map((unit) => ({
        value: unit,
        labelTextId: UNIT_CHOICE_TEXT_IDS[unit].label,
      }))}
    />
  </div>
);
