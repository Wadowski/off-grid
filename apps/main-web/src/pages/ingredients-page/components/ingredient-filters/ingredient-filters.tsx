// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Select, Text, TextField } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { ALL_CATEGORIES_VALUE } from "../../../../food/constants.js";
import type { FoodIngredientCategory } from "../../../../food/types.js";
import {
  ingredientFiltersStyle,
  ingredientFilterRowStyle,
  ingredientsHeaderStyle,
} from "./styles.js";
import type { IngredientFiltersProps } from "./types.js";

export const IngredientFilters = ({
  query,
  categoryCode,
  categories,
  onQueryChange,
  onCategoryChange,
}: IngredientFiltersProps) => (
  <div style={ingredientFiltersStyle}>
    <div style={ingredientsHeaderStyle}>
      <Text variant="heading" textId="food.ingredients.list.heading" />
      <Button as={Link} to="/meals/ingredients/new" data-testid="ingredient-new">
        <Text variant="action" textId="food.ingredients.list.newIngredient" />
      </Button>
    </div>
    <div style={ingredientFilterRowStyle}>
      <TextField
        type="search"
        data-testid="ingredient-search"
        label={<Text variant="label" textId="food.ingredients.list.search" />}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <div>
        <Text variant="label" textId="food.ingredients.list.category" />
        <Select
          data-testid="ingredient-category-filter"
          labelTextId="food.ingredients.list.category"
          value={categoryCode}
          onChange={(event) => onCategoryChange(event.target.value)}
          options={[
            { value: ALL_CATEGORIES_VALUE, labelTextId: "food.ingredients.list.allCategories" },
            ...categories.map((category: FoodIngredientCategory) => ({
              value: category.code,
              label: category.name,
            })),
          ]}
        />
      </div>
    </div>
  </div>
);
