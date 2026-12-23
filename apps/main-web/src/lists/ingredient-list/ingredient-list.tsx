// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { IngredientRow } from "./components/ingredient-row/ingredient-row.js";
import { IngredientTable } from "./components/ingredient-table/ingredient-table.js";
import {
  ingredientListFooterStyle,
  ingredientListItemStyle,
  ingredientListStyle,
} from "./styles.js";
import type { IngredientListProps } from "./types.js";

export const IngredientList = ({
  ingredients,
  categories,
  allergens,
  hasMore,
  loadingMore,
  onLoadMore,
  onSelect,
}: IngredientListProps) => {
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  return (
    <div data-testid="ingredient-list">
      {phone ? (
        <ul style={ingredientListStyle}>
          {ingredients.map((ingredient, index) => (
            <li key={ingredient.id} style={ingredientListItemStyle(index)}>
              <IngredientRow
                ingredient={ingredient}
                categories={categories}
                allergens={allergens}
                onSelect={onSelect}
              />
            </li>
          ))}
        </ul>
      ) : (
        <IngredientTable
          ingredients={ingredients}
          categories={categories}
          allergens={allergens}
          onSelect={onSelect}
        />
      )}
      {hasMore ? (
        <div style={ingredientListFooterStyle}>
          <Button
            variant="secondary"
            data-testid="ingredient-load-more"
            state={loadingMore ? "loading" : "idle"}
            onClick={onLoadMore}
          >
            <Text variant="action" textId="food.ingredients.list.loadMore" />
          </Button>
        </div>
      ) : null}
    </div>
  );
};
