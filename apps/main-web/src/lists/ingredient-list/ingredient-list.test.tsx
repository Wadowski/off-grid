// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FoodIngredient, FoodIngredientCategory } from "../../food/types.js";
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

const OATS = ingredient("3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f", "Oats");

describe("IngredientList", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows each ingredient with its category name", () => {
    render(
      <MemoryRouter>
        <IngredientList
          ingredients={[OATS]}
          categories={CATEGORIES}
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
