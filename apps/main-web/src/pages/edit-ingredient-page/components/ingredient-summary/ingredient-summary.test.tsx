// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import type { FoodIngredient, FoodReferenceData } from "../../../../food/types.js";
import { IngredientSummary } from "./ingredient-summary.js";

const REFERENCE: FoodReferenceData = {
  nutrients: [
    { code: "energy", group: "macro", unit: "kcal", name: "Energy" },
    { code: "protein", group: "macro", unit: "g", name: "Protein" },
    { code: "carbohydrates", group: "macro", unit: "g", name: "Carbohydrates" },
    { code: "fat", group: "macro", unit: "g", name: "Fat" },
  ],
  allergens: [{ code: "milk", name: "Milk" }],
  dietTypes: [{ code: "vegetarian", name: "Vegetarian" }],
  categories: [{ code: "dairy", name: "Dairy" }],
};

const INGREDIENT: FoodIngredient = {
  id: "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f",
  name: "Mozzarella",
  categoryCode: "dairy",
  unit: "g",
  nutrients: [
    { code: "energy", amount: 280 },
    { code: "protein", amount: 22 },
    { code: "fat", amount: 21 },
  ],
  allergenCodes: ["milk"],
  dietTypeCodes: ["vegetarian"],
  translations: {},
  createdBy: "7c2e9d1b-4a6f-4b8e-9c3d-2f1a0b9e8d7c",
  archivedAt: null,
  createdAt: "2026-12-19T10:00:00.000Z",
  updatedAt: "2026-12-19T10:00:00.000Z",
  version: 1,
};

const renderSummary = (ingredient: FoodIngredient) =>
  render(
    <MemoryRouter>
      <IngredientSummary ingredient={ingredient} reference={REFERENCE} />
    </MemoryRouter>,
  );

describe("IngredientSummary", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the category, unit, macros, allergens and diet types without actions", () => {
    renderSummary(INGREDIENT);

    expect(screen.getByRole("heading", { level: 1, name: "Mozzarella" })).toBeInTheDocument();
    for (const text of ["Dairy", "Weight (g)", "280 kcal", "22 g", "21 g", "Milk", "Vegetarian"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows a dash for a missing macro", () => {
    renderSummary(INGREDIENT);

    expect(screen.getByText("Carbohydrates").closest("div")).toHaveTextContent("Carbohydrates–");
  });

  it("says none when there are no allergens or diet types", () => {
    renderSummary({ ...INGREDIENT, allergenCodes: [], dietTypeCodes: [] });

    expect(screen.getAllByText("None")).toHaveLength(2);
  });
});
