// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Select, Text } from "@offgrid/ui";
import { useState } from "react";
import { ADD_CATEGORY_VALUE } from "../../../../food/constants.js";
import { CategoryAddRow } from "../category-add-row/category-add-row.js";
import { categoryFieldStyle, categoryLabelStyle } from "./styles.js";
import type { IngredientCategoryFieldProps } from "./types.js";

export const IngredientCategoryField = ({
  categories,
  value,
  error,
  onChange,
  onCategoryAdded,
}: IngredientCategoryFieldProps) => {
  const [adding, setAdding] = useState(false);
  const selectValue = adding ? ADD_CATEGORY_VALUE : value;

  const handleSelect = (nextValue: string) => {
    if (nextValue === ADD_CATEGORY_VALUE) {
      setAdding(true);
      return;
    }
    setAdding(false);
    onChange(nextValue);
  };

  return (
    <div style={categoryFieldStyle}>
      <div style={categoryLabelStyle}>
        <Text variant="label" textId="food.ingredients.form.category" />
      </div>
      <Select
        data-testid="ingredient-category-select"
        labelTextId="food.ingredients.form.category"
        value={selectValue}
        onChange={(event) => handleSelect(event.target.value)}
        options={[
          { value: "", labelTextId: "food.ingredients.form.chooseCategory" },
          ...categories.map((category) => ({ value: category.code, label: category.name })),
          { value: ADD_CATEGORY_VALUE, labelTextId: "food.ingredients.form.addCategory" },
        ]}
      />
      {error === undefined ? null : <Text variant="error" textId={error} />}
      {adding ? (
        <CategoryAddRow
          onAdded={(category) => {
            setAdding(false);
            onCategoryAdded(category);
          }}
          onCancel={() => setAdding(false)}
        />
      ) : null}
    </div>
  );
};
