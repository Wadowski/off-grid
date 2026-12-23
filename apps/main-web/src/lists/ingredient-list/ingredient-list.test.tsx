// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FoodIngredient, FoodIngredientCategory } from "../../food/types.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { IngredientList } from "./ingredient-list.js";

const CATEGORIES: FoodIngredientCategory[] = [{ code: "grains", name: "Grains" }];

const ingredient = (id: string, name: string): FoodIngredient => ({
  id,
  name,
  categoryCode: "grains",
  unit: "g",
  nutrients: [],
  allergenCodes: [],
  dietTypeCodes: [],
  translations: {},
  createdBy: "7c2e9d1b-4a6f-4b8e-9c3d-2f1a0b9e8d7c",
  archivedAt: null,
  createdAt: "2026-12-19T10:00:00.000Z",
  updatedAt: "2026-12-19T10:00:00.000Z",
  version: 1,
});

const ALLERGENS = [{ code: "gluten", name: "Gluten" }];

const originalMatchMedia = window.matchMedia;

const showOnPhone = () => {
  window.matchMedia = (query: string) =>
    ({
      ...originalMatchMedia(query),
      matches: query === PHONE_CHROME_MEDIA_QUERY,
    }) as MediaQueryList;
};

const OATS = ingredient("3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f", "Oats");

describe("IngredientList", () => {
  afterEach(() => {
    cleanup();
    window.matchMedia = originalMatchMedia;
  });

  const renderList = (ingredients: FoodIngredient[]) =>
    render(
      <MemoryRouter>
        <IngredientList
          ingredients={ingredients}
          categories={CATEGORIES}
          allergens={ALLERGENS}
          hasMore={false}
          loadingMore={false}
          onLoadMore={vi.fn()}
        />
      </MemoryRouter>,
    );

  const OATS_WITH_VALUES: FoodIngredient = {
    ...OATS,
    nutrients: [{ code: "energy", amount: 379 }],
    allergenCodes: ["gluten"],
  };

  it("shows a table with the nutrients and allergens, and a dash for a missing one", () => {
    renderList([OATS_WITH_VALUES]);

    expect(screen.getByRole("table", { name: "Ingredients" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(8);
    expect(screen.getByRole("link", { name: "Oats" })).toBeInTheDocument();
    expect(screen.getByText("379")).toBeInTheDocument();
    expect(screen.getAllByText("–")).toHaveLength(3);
    expect(screen.getByText("Gluten")).toBeInTheDocument();
  });

  it("shows rows with the category, energy and allergens on a phone", () => {
    showOnPhone();
    renderList([OATS_WITH_VALUES]);

    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveTextContent("OatsGrains · 379 kcal per 100 gGluten");
  });

  it("shows each ingredient with its category name", () => {
    render(
      <MemoryRouter>
        <IngredientList
          ingredients={[OATS]}
          categories={CATEGORIES}
          allergens={ALLERGENS}
          hasMore={false}
          loadingMore={false}
          onLoadMore={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("Oats")).toBeInTheDocument();
    expect(screen.getByText("Grains")).toBeInTheDocument();
    expect(screen.queryByTestId("ingredient-load-more")).not.toBeInTheDocument();
  });

  it("passes the chosen ingredient to onSelect when it is used as a picker", () => {
    const onSelect = vi.fn();
    render(
      <MemoryRouter>
        <IngredientList
          ingredients={[OATS]}
          categories={CATEGORIES}
          allergens={ALLERGENS}
          hasMore={false}
          loadingMore={false}
          onLoadMore={vi.fn()}
          onSelect={onSelect}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTestId(`ingredient-row-${OATS.id}`));

    expect(onSelect).toHaveBeenCalledWith(OATS);
  });

  it("offers to load the next page while more ingredients exist", () => {
    const onLoadMore = vi.fn();
    render(
      <MemoryRouter>
        <IngredientList
          ingredients={[OATS]}
          categories={CATEGORIES}
          allergens={ALLERGENS}
          hasMore
          loadingMore={false}
          onLoadMore={onLoadMore}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTestId("ingredient-load-more"));

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });
});
