// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Select, Text } from "@offgrid/ui";
import { categoryFieldStyle } from "./styles.js";
import type { IngredientCategoryFieldProps } from "./types.js";

export const IngredientCategoryField = ({
  categories,
  value,
  error,
  onChange,
}: IngredientCategoryFieldProps) => (
  <div style={categoryFieldStyle}>
    <Text variant="label" textId="food.ingredients.form.category" />
    <Select
      variant="field"
      data-testid="ingredient-category-select"
      labelTextId="food.ingredients.form.category"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      options={[
        { value: "", labelTextId: "food.ingredients.form.chooseCategory" },
        ...categories.map((category) => ({ value: category.code, label: category.name })),
      ]}
    />
    {error === undefined ? null : <Text variant="error" textId={error} />}
  </div>
);
