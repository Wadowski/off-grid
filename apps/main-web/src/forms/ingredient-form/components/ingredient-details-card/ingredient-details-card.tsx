// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { AddCategory } from "../add-category/add-category.js";
import { IngredientCategoryField } from "../ingredient-category-field/ingredient-category-field.js";
import { IngredientFormCard } from "../ingredient-form-card/ingredient-form-card.js";
import { IngredientNameField } from "../ingredient-name-field/ingredient-name-field.js";
import { IngredientUnitField } from "../ingredient-unit-field/ingredient-unit-field.js";
import { detailsSelectsStyle } from "./styles.js";
import type { IngredientDetailsCardProps } from "./types.js";

export const IngredientDetailsCard = ({
  mode,
  values,
  errors,
  categories,
  onChange,
  onCategoryAdded,
}: IngredientDetailsCardProps) => (
  <IngredientFormCard titleTextId="food.ingredients.form.details">
    <IngredientNameField
      value={values.name}
      error={errors.name}
      onChange={(name) => onChange({ name })}
    />
    <div style={detailsSelectsStyle}>
      <IngredientCategoryField
        categories={categories}
        value={values.categoryCode}
        error={errors.category}
        onChange={(categoryCode) => onChange({ categoryCode })}
      />
      <IngredientUnitField
        value={values.unitChoice}
        locked={mode === "edit"}
        onChange={(unitChoice) => onChange({ unitChoice })}
      />
    </div>
    <AddCategory onCategoryAdded={onCategoryAdded} />
  </IngredientFormCard>
);
