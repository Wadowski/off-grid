// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { IngredientFormCard } from "../ingredient-form-card/ingredient-form-card.js";
import { MicronutrientSection } from "../micronutrient-section/micronutrient-section.js";
import { NutrientField } from "../nutrient-field/nutrient-field.js";
import { macroGridStyle } from "./styles.js";
import type { NutrientFieldsProps } from "./types.js";

export const NutrientFields = ({
  basisTextId,
  nutrients,
  values,
  errors,
  onChange,
}: NutrientFieldsProps) => {
  const macros = nutrients.filter((nutrient) => nutrient.group === "macro");
  const micros = nutrients.filter((nutrient) => nutrient.group === "micro");
  const renderField = (nutrient: (typeof nutrients)[number]) => (
    <NutrientField
      key={nutrient.code}
      nutrient={nutrient}
      input={values[nutrient.code]}
      errorTextId={errors[nutrient.code]}
      onChange={onChange}
    />
  );

  return (
    <IngredientFormCard titleTextId="food.ingredients.form.macros">
      <Text variant="status" textId={basisTextId} />
      <div style={macroGridStyle}>{macros.map(renderField)}</div>
      <MicronutrientSection>{micros.map(renderField)}</MicronutrientSection>
    </IngredientFormCard>
  );
};
