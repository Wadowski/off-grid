// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FilterChip, Text, TextField, VisuallyHidden } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { ALL_CATEGORIES_VALUE } from "../../../../food/constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { categoryChipsStyle, ingredientFiltersStyle } from "./styles.js";
import type { IngredientFiltersProps } from "./types.js";

export const IngredientFilters = ({
  query,
  categoryCode,
  categories,
  onQueryChange,
  onCategoryChange,
}: IngredientFiltersProps) => {
  const { t } = useTranslation();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const chipSize = phone ? "large" : "medium";

  return (
    <div style={ingredientFiltersStyle(phone)}>
      <TextField
        type="search"
        data-testid="ingredient-search"
        label={
          <VisuallyHidden>
            <Text variant="label" textId="food.ingredients.list.search" />
          </VisuallyHidden>
        }
        placeholder={t("food.ingredients.list.search")}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <div
        role="group"
        aria-label={t("food.ingredients.list.category")}
        data-testid="ingredient-category-filter"
        style={categoryChipsStyle}
      >
        <FilterChip
          data-testid="category-chip-all"
          size={chipSize}
          showCheck
          selected={categoryCode === ALL_CATEGORIES_VALUE}
          onToggle={() => onCategoryChange(ALL_CATEGORIES_VALUE)}
          label={<Text variant="label" textId="food.ingredients.list.allCategories" />}
        />
        {categories.map((category) => (
          <FilterChip
            key={category.code}
            data-testid={`category-chip-${category.code}`}
            size={chipSize}
            showCheck
            selected={categoryCode === category.code}
            onToggle={() => onCategoryChange(category.code)}
            label={<Text variant="label" value={category.name} />}
          />
        ))}
      </div>
    </div>
  );
};
