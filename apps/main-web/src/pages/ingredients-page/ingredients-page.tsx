// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState, Text } from "@offgrid/ui";
import { useNavigate } from "react-router-dom";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { useFoodReferenceData } from "../../food/use-food-reference-data.js";
import { useIngredientSearch } from "../../food/use-ingredient-search.js";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { IngredientList } from "../../lists/ingredient-list/ingredient-list.js";
import { IngredientListSkeleton } from "../../lists/ingredient-list/components/ingredient-list-skeleton/ingredient-list-skeleton.js";
import { IngredientFilters } from "./components/ingredient-filters/ingredient-filters.js";
import { useState } from "react";
import type { FoodIngredient } from "../../food/types.js";
import { ingredientsPageStyle } from "./styles.js";

export const IngredientsPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [categoryCode, setCategoryCode] = useState("");
  const { reference } = useFoodReferenceData();
  const search = useIngredientSearch({ query, categoryCode });
  const isFiltered = query.trim() !== "" || categoryCode !== "";
  const categories = reference?.categories ?? [];

  return (
    <PageColumn>
      <div style={ingredientsPageStyle}>
        <IngredientFilters
          query={query}
          categoryCode={categoryCode}
          categories={categories}
          onQueryChange={setQuery}
          onCategoryChange={setCategoryCode}
        />
        <AsyncResourceView
          resource={toAsyncResource(search.status, search.ingredients)}
          skeleton={<IngredientListSkeleton />}
          isEmpty={(items) => items.length === 0}
          empty={
            isFiltered ? (
              <Text variant="body" textId="food.ingredients.list.noMatch" />
            ) : (
              <EmptyState
                testId="ingredient-list-empty"
                titleTextId="food.ingredients.list.empty"
                action={{
                  textId: "food.ingredients.list.newIngredient",
                  testId: "ingredient-empty-new",
                  onClick: () => navigate("/meals/ingredients/new"),
                }}
              />
            )
          }
          errorTextId="food.ingredients.errors.loadFailed"
          onRetry={search.reload}
        >
          {(items) => (
            <IngredientList
              ingredients={items}
              categories={categories}
              hasMore={search.hasMore}
              loadingMore={search.loadingMore}
              onLoadMore={() => void search.loadMore()}
              onSelect={(ingredient: FoodIngredient) =>
                navigate(`/meals/ingredients/${encodeURIComponent(ingredient.id)}`)
              }
            />
          )}
        </AsyncResourceView>
      </div>
    </PageColumn>
  );
};
