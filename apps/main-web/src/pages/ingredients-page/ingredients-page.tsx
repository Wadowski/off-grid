// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState, Text } from "@offgrid/ui";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { useFoodReferenceData } from "../../food/use-food-reference-data.js";
import { useIngredientSearch } from "../../food/use-ingredient-search.js";
import { IngredientListSkeleton } from "../../lists/ingredient-list/components/ingredient-list-skeleton/ingredient-list-skeleton.js";
import { IngredientList } from "../../lists/ingredient-list/ingredient-list.js";
import { IngredientFilters } from "./components/ingredient-filters/ingredient-filters.js";
import { IngredientsHeader } from "./components/ingredients-header/ingredients-header.js";
import { ingredientsEmptyStyle, ingredientsPageStyle } from "./styles.js";

export const IngredientsPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [categoryCode, setCategoryCode] = useState("");
  const { reference } = useFoodReferenceData();
  const search = useIngredientSearch({ query, categoryCode });
  const isFiltered = query.trim() !== "" || categoryCode !== "";
  const showCatalogEmpty = search.isCatalogEmpty && !isFiltered;
  const categories = reference?.categories ?? [];

  return (
    <div style={ingredientsPageStyle}>
      <IngredientsHeader showNewButton={!showCatalogEmpty} />
      {showCatalogEmpty ? null : (
        <IngredientFilters
          query={query}
          categoryCode={categoryCode}
          categories={categories}
          onQueryChange={setQuery}
          onCategoryChange={setCategoryCode}
        />
      )}
      <AsyncResourceView
        resource={toAsyncResource(search.status, search.ingredients)}
        skeleton={<IngredientListSkeleton />}
        isEmpty={(items) => items.length === 0}
        empty={
          showCatalogEmpty ? (
            <div style={ingredientsEmptyStyle}>
              <EmptyState
                testId="ingredient-list-empty"
                iconName="egg_alt"
                iconSize="1.75rem"
                iconTileSize="3.5rem"
                titleTextId="food.ingredients.list.empty"
                hintTextId="food.ingredients.list.emptyHint"
                action={{
                  textId: "food.ingredients.list.newIngredient",
                  testId: "ingredient-empty-new",
                  variant: "primary",
                  iconName: "add",
                  onClick: () => navigate("/meals/ingredients/new"),
                }}
              />
            </div>
          ) : (
            <Text variant="body" textId="food.ingredients.list.noMatch" />
          )
        }
        errorTextId="food.ingredients.errors.loadFailed"
        onRetry={search.reload}
      >
        {(items) => (
          <IngredientList
            ingredients={items}
            categories={categories}
            allergens={reference?.allergens ?? []}
            hasMore={search.hasMore}
            loadingMore={search.loadingMore}
            onLoadMore={() => void search.loadMore()}
          />
        )}
      </AsyncResourceView>
    </div>
  );
};
