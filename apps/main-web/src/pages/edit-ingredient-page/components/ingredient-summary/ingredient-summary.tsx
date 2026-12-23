// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { toIngredientRowValues } from "../../../../food/to-ingredient-row-values.js";
import { UNIT_CHOICE_TEXT_IDS } from "../../../../food/unit-choice-text-ids.js";
import { IngredientFormCard } from "../../../../forms/ingredient-form/components/ingredient-form-card/ingredient-form-card.js";
import { IngredientFormHeader } from "../../../../forms/ingredient-form/components/ingredient-form-header/ingredient-form-header.js";
import { cardAreaStyle, columnsStyle } from "../../../../forms/ingredient-form/styles.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { SummaryMacros } from "./components/summary-macros/summary-macros.js";
import { SummaryTags } from "./components/summary-tags/summary-tags.js";
import { SummaryValue } from "./components/summary-value/summary-value.js";
import { ingredientSummaryStyle } from "./styles.js";
import type { IngredientSummaryProps } from "./types.js";

export const IngredientSummary = ({ ingredient, reference }: IngredientSummaryProps) => {
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const values = toIngredientRowValues(ingredient, reference.categories, reference.allergens);
  const unit = UNIT_CHOICE_TEXT_IDS[values.unitChoice];
  const dietTypeNames = ingredient.dietTypeCodes.map(
    (code) => reference.dietTypes.find((dietType) => dietType.code === code)?.name ?? code,
  );

  return (
    <div style={ingredientSummaryStyle} data-testid="ingredient-summary">
      <IngredientFormHeader title={<Text variant="heading" value={ingredient.name} />} />
      <div style={columnsStyle(phone)}>
        <div style={cardAreaStyle(phone, "details")}>
          <IngredientFormCard titleTextId="food.ingredients.form.details">
            <dl>
              <SummaryValue labelTextId="food.ingredients.form.category">
                {values.categoryName === undefined ? (
                  <Text variant="body" textId="food.ingredients.list.missingValue" />
                ) : (
                  <Text variant="body" value={values.categoryName} />
                )}
              </SummaryValue>
              <SummaryValue labelTextId="food.ingredients.form.unit">
                <Text variant="body" textId={unit.label} />
              </SummaryValue>
            </dl>
          </IngredientFormCard>
        </div>
        <div style={cardAreaStyle(phone, "macros")}>
          <SummaryMacros values={values} nutrients={reference.nutrients} />
        </div>
        <div style={cardAreaStyle(phone, "allergens")}>
          <SummaryTags titleTextId="food.ingredients.form.allergens" names={values.allergenNames} />
        </div>
        <div style={cardAreaStyle(phone, "diet")}>
          <SummaryTags titleTextId="food.ingredients.form.dietTypes" names={dietTypeNames} />
        </div>
      </div>
    </div>
  );
};
