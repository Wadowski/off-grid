// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  Button,
  ChoiceChips,
  EmptyState,
  MaterialIcon,
  Skeleton,
  Text,
  TextField,
  VisuallyHidden,
} from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { EMPTY_DISCOVERY_FILTERS } from "../../food/constants.js";
import { countActiveFilters } from "../../food/count-active-filters.js";
import { toggleCode } from "../../food/toggle-code.js";
import type { MealDiscoveryFilters } from "../../food/types.js";
import { useMealDiscovery } from "../../food/use-meal-discovery.js";
import { useIsNarrow } from "../../media/use-is-narrow.js";
import { AddToPlanSheet } from "./components/add-to-plan-sheet/add-to-plan-sheet.js";
import { MealCardView } from "./components/meal-card/meal-card.js";
import { MealFiltersDialog } from "./components/meal-filters-dialog/meal-filters-dialog.js";
import {
  discoveryBackStyle,
  discoveryButtonLabelStyle,
  discoveryFiltersButtonStyle,
  discoveryGridStyle,
  discoveryMoreStyle,
  discoveryPageStyle,
  discoveryResultsStyle,
  discoverySearchStyle,
  discoveryToolbarStyle,
} from "./styles.js";
import type { DiscoveryDialog } from "./types.js";

export const MealDiscoveryPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const narrow = useIsNarrow();
  const [filters, setFilters] = useState<MealDiscoveryFilters>(EMPTY_DISCOVERY_FILTERS);
  const [dialog, setDialog] = useState<DiscoveryDialog>(null);
  const discovery = useMealDiscovery(filters);
  const activeCount = countActiveFilters(filters);
  const filtering = activeCount > 0 || filters.query.trim() !== "";

  return (
    <div style={discoveryPageStyle} data-testid="meal-discovery-page">
      <Link to="/meals/planner" style={discoveryBackStyle} data-testid="meal-discovery-back">
        <MaterialIcon name="chevron_left" size="16px" color="currentColor" />
        <Text variant="label" element="span" textId="food.discovery.back" />
      </Link>
      <Text variant="heading" textId="food.discovery.heading" />
      <div style={discoveryToolbarStyle}>
        <div style={discoverySearchStyle}>
          <TextField
            type="search"
            data-testid="meal-discovery-search"
            label={
              <VisuallyHidden>
                <Text variant="label" element="span" textId="food.discovery.search" />
              </VisuallyHidden>
            }
            placeholder={t("food.discovery.searchPlaceholder")}
            value={filters.query}
            onChange={(event) => setFilters({ ...filters, query: event.target.value })}
          />
        </div>
        {narrow ? null : (
          <ChoiceChips
            choices={discovery.mealTypes.map((type) => ({ code: type.code, label: type.name }))}
            selected={filters.typeCodes}
            onToggle={(code) =>
              setFilters({ ...filters, typeCodes: toggleCode(filters.typeCodes, code) })
            }
          />
        )}
        <div style={discoveryFiltersButtonStyle}>
          <Button
            variant="secondary"
            data-testid="meal-filters-open"
            onClick={() => setDialog({ kind: "filters" })}
          >
            <span style={discoveryButtonLabelStyle}>
              <MaterialIcon name="tune" size="18px" color="currentColor" />
              {activeCount === 0 ? (
                <Text variant="action" textId="food.discovery.filters" />
              ) : (
                <Text
                  variant="action"
                  textId="food.discovery.filtersWithCount"
                  values={{ count: activeCount }}
                />
              )}
            </span>
          </Button>
        </div>
      </div>
      <AsyncResourceView
        resource={toAsyncResource(discovery.status, discovery.cards)}
        skeleton={
          <div style={discoveryGridStyle} data-testid="meal-discovery-loading">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} height="16rem" />
            ))}
          </div>
        }
        errorTextId="food.discovery.loadFailed"
        onRetry={discovery.reload}
        isEmpty={(cards) => cards.length === 0}
        empty={
          filtering ? (
            <EmptyState
              testId="meal-discovery-no-match"
              iconName="search_off"
              titleTextId="food.discovery.noMatchTitle"
              hintTextId="food.discovery.noMatchHint"
              action={{
                textId: "food.discovery.clearFilters",
                testId: "meal-discovery-clear",
                onClick: () => setFilters(EMPTY_DISCOVERY_FILTERS),
              }}
            />
          ) : (
            <EmptyState
              testId="meal-discovery-empty"
              iconName="restaurant"
              titleTextId="food.discovery.emptyTitle"
              hintTextId="food.discovery.emptyHint"
              action={{
                textId: "food.discovery.newMeal",
                testId: "meal-discovery-new",
                onClick: () => navigate("/meals/new"),
              }}
            />
          )
        }
      >
        {(cards) => (
          <div style={discoveryResultsStyle}>
            <div style={discoveryGridStyle}>
              {cards.map((card) => (
                <MealCardView
                  key={card.mealId}
                  card={card}
                  onAddToPlan={(chosen) => setDialog({ kind: "add", card: chosen })}
                />
              ))}
            </div>
            {discovery.hasMore ? (
              <div style={discoveryMoreStyle}>
                {discovery.loadMoreFailed ? (
                  <Text variant="error" role="alert" textId="food.discovery.loadMoreFailed" />
                ) : null}
                <Button
                  variant="secondary"
                  state={discovery.loadingMore ? "loading" : "idle"}
                  data-testid="meal-discovery-load-more"
                  onClick={() => void discovery.loadMore()}
                >
                  <Text variant="action" textId="food.discovery.loadMore" />
                </Button>
              </div>
            ) : null}
          </div>
        )}
      </AsyncResourceView>
      {dialog?.kind === "filters" ? (
        <MealFiltersDialog
          filters={filters}
          mealTypes={discovery.mealTypes}
          onChange={setFilters}
          onClose={() => setDialog(null)}
        />
      ) : null}
      {dialog?.kind === "add" ? (
        <AddToPlanSheet card={dialog.card} onClose={() => setDialog(null)} />
      ) : null}
    </div>
  );
};
