// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { IngredientRow } from "./components/ingredient-row/ingredient-row.js";
import { ingredientListFooterStyle, ingredientListStyle } from "./styles.js";
import type { IngredientListProps } from "./types.js";

export const IngredientList = ({
  ingredients,
  categories,
  hasMore,
  loadingMore,
  onLoadMore,
  onSelect,
}: IngredientListProps) => (
  <div data-testid="ingredient-list">
    <ul style={ingredientListStyle}>
      {ingredients.map((ingredient) => (
        <li key={ingredient.id}>
          <IngredientRow
            ingredient={ingredient}
            categoryName={
              categories.find((category) => category.code === ingredient.categoryCode)?.name
            }
            onSelect={onSelect}
          />
        </li>
      ))}
    </ul>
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
