// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Select, Text, TextField } from "@offgrid/ui";
import { DISPLAY_UNIT_LABELS } from "../../../../food/constants.js";
import { nutrientDisplayUnitsFor } from "../../../../food/nutrient-display-units.js";
import type { NutrientDisplayUnit } from "../../../../food/types.js";
import type { NutrientFieldProps } from "./types.js";
import { nutrientFieldStyle, nutrientRowStyle } from "./styles.js";

export const NutrientField = ({ nutrient, input, errorTextId, onChange }: NutrientFieldProps) => {
  const displayUnits = nutrientDisplayUnitsFor(nutrient.unit);
  const amount = input?.amount ?? "";
  const displayUnit: NutrientDisplayUnit = input?.displayUnit ?? nutrient.unit;
  const isEnergy = nutrient.unit === "kcal";

  return (
    <div style={nutrientFieldStyle}>
      <div style={nutrientRowStyle}>
        <TextField
          data-testid={`nutrient-${nutrient.code}`}
          inputMode="decimal"
          autoComplete="off"
          label={<Text variant="label" value={nutrient.name} />}
          value={amount}
          onChange={(event) => onChange(nutrient.code, { amount: event.target.value, displayUnit })}
          error={
            errorTextId === undefined ? undefined : <Text variant="error" textId={errorTextId} />
          }
          trailing={isEnergy ? <Text variant="caption" value="kcal" /> : undefined}
        />
        {isEnergy ? null : (
          <Select
            variant="field"
            labelTextId="food.ingredients.form.nutrientUnit"
            data-testid={`nutrient-${nutrient.code}-unit`}
            value={displayUnit}
            onChange={(event) =>
              onChange(nutrient.code, {
                amount,
                displayUnit: event.target.value as NutrientDisplayUnit,
              })
            }
            options={displayUnits.map((unit) => ({
              value: unit,
              label: DISPLAY_UNIT_LABELS[unit],
            }))}
          />
        )}
      </div>
    </div>
  );
};
