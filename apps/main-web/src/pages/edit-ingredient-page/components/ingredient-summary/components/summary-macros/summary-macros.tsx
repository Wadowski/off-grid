// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { UNIT_CHOICE_TEXT_IDS } from "../../../../../../food/unit-choice-text-ids.js";
import { IngredientFormCard } from "../../../../../../forms/ingredient-form/components/ingredient-form-card/ingredient-form-card.js";
import { SummaryValue } from "../summary-value/summary-value.js";
import { SUMMARY_MACRO_CODES } from "./constants.js";
import type { SummaryMacrosProps } from "./types.js";

export const SummaryMacros = ({ values, nutrients }: SummaryMacrosProps) => (
  <IngredientFormCard titleTextId="food.ingredients.form.macros">
    <Text variant="status" textId={UNIT_CHOICE_TEXT_IDS[values.unitChoice].basis} />
    <dl>
      {SUMMARY_MACRO_CODES.map((code) => {
        const amount = values[code];
        return (
          <SummaryValue
            key={code}
            label={nutrients.find((nutrient) => nutrient.code === code)?.name ?? code}
          >
            {amount === undefined ? (
              <Text variant="body" textId="food.ingredients.list.missingValue" />
            ) : (
              <Text
                variant="body"
                textId={
                  code === "energy"
                    ? "food.ingredients.summary.kcal"
                    : "food.ingredients.list.grams"
                }
                values={{ amount }}
              />
            )}
          </SummaryValue>
        );
      })}
    </dl>
  </IngredientFormCard>
);
