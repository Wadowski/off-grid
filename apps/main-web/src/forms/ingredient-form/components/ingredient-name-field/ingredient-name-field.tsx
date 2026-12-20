// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TextField } from "@offgrid/ui";
import { INGREDIENT_NAME_INPUT_ID, INGREDIENT_NAME_MAX_LENGTH } from "../../constants.js";
import type { IngredientNameFieldProps } from "./types.js";

export const IngredientNameField = ({ value, error, onChange }: IngredientNameFieldProps) => (
  <TextField
    id={INGREDIENT_NAME_INPUT_ID}
    data-testid="ingredient-name-input"
    label={<Text variant="label" textId="food.ingredients.form.name" />}
    value={value}
    maxLength={INGREDIENT_NAME_MAX_LENGTH}
    autoComplete="off"
    onChange={(event) => onChange(event.target.value)}
    error={error === undefined ? undefined : <Text variant="error" textId={error} />}
  />
);
