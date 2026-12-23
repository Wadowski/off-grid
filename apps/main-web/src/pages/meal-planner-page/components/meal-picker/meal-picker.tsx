// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Radio, Skeleton, SkeletonGroup, Text, TextField } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { AsyncResourceView } from "../../../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../../../async-resource/to-async-resource.js";
import { MealDetails } from "../meal-details/meal-details.js";
import {
  mealListStyle,
  mealMessageStyle,
  mealRowStyle,
  mealTitleStyle,
  pickerStyle,
} from "./styles.js";
import type { MealPickerProps } from "./types.js";

export const MealPicker = ({
  meals,
  search,
  status,
  query,
  selectedId,
  onQueryChange,
  onSelect,
  onRetry,
}: MealPickerProps) => {
  const { t } = useTranslation();

  return (
    <div style={pickerStyle}>
      <TextField
        type="search"
        data-testid="planner-add-search"
        label={<Text variant="label" element="span" textId="food.planner.meal" />}
        placeholder={t("food.planner.searchMeals")}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <AsyncResourceView
        resource={toAsyncResource(status, meals)}
        skeleton={
          <SkeletonGroup>
            <div style={mealListStyle}>
              <Skeleton height="2.75rem" />
              <Skeleton height="2.75rem" />
              <Skeleton height="2.75rem" />
            </div>
          </SkeletonGroup>
        }
        errorTextId="food.planner.mealsLoadFailed"
        onRetry={onRetry}
        isEmpty={(found) => found.length === 0}
        empty={
          search === "" ? (
            <div style={mealMessageStyle}>
              <Text variant="body" textId="food.planner.empty.title" />
              <Link to="/meals/new">
                <Text variant="link" textId="food.planner.empty.action" />
              </Link>
            </div>
          ) : (
            <Text variant="body" textId="food.planner.noMatch" />
          )
        }
      >
        {(found) => (
          <div role="radiogroup" aria-label={t("food.planner.meal")} style={mealListStyle}>
            {found.map((meal) => (
              <Radio
                key={meal.id}
                row
                name="planner-meal"
                value={meal.id}
                checked={meal.id === selectedId}
                onChange={() => onSelect(meal.id)}
                data-testid={`planner-meal-radio-${meal.id}`}
                label={
                  <span style={mealRowStyle}>
                    <Text variant="body" element="span" style={mealTitleStyle} value={meal.title} />
                    <MealDetails meal={meal} />
                  </span>
                }
              />
            ))}
          </div>
        )}
      </AsyncResourceView>
      {status === "ready" && meals.some((meal) => meal.energy?.partial) ? (
        <Text variant="caption" textId="food.discovery.partialNote" />
      ) : null}
    </div>
  );
};
