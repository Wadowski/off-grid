// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, VisuallyHidden } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { IngredientTableRow } from "./components/ingredient-table-row/ingredient-table-row.js";
import { NUMERIC_COLUMN_TEXT_IDS, TEXT_COLUMN_TEXT_IDS } from "./constants.js";
import {
  ingredientTableFrameStyle,
  ingredientTableHeadingStyle,
  ingredientTableNumericHeadingStyle,
  ingredientTableStyle,
} from "./styles.js";
import type { IngredientTableProps } from "./types.js";

export const IngredientTable = ({
  ingredients,
  categories,
  allergens,
  onSelect,
}: IngredientTableProps) => {
  const { t } = useTranslation();
  return (
    <div
      role="region"
      aria-label={t("food.ingredients.list.tableLabel")}
      tabIndex={0}
      className="og-focusable"
      style={ingredientTableFrameStyle}
    >
      <table style={ingredientTableStyle}>
        <caption>
          <VisuallyHidden>
            <Text variant="caption" textId="food.ingredients.list.heading" />
          </VisuallyHidden>
        </caption>
        <thead>
          <tr>
            {TEXT_COLUMN_TEXT_IDS.map((textId) => (
              <th key={textId} scope="col" style={ingredientTableHeadingStyle}>
                <Text variant="caption" textId={textId} />
              </th>
            ))}
            {NUMERIC_COLUMN_TEXT_IDS.map((textId) => (
              <th key={textId} scope="col" style={ingredientTableNumericHeadingStyle}>
                <Text variant="caption" textId={textId} />
              </th>
            ))}
            <th scope="col" style={ingredientTableHeadingStyle}>
              <Text variant="caption" textId="food.ingredients.list.columns.allergens" />
            </th>
          </tr>
        </thead>
        <tbody>
          {ingredients.map((ingredient) => (
            <IngredientTableRow
              key={ingredient.id}
              ingredient={ingredient}
              categories={categories}
              allergens={allergens}
              onSelect={onSelect}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
