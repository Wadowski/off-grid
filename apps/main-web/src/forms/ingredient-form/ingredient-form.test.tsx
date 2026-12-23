// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import type { FoodReferenceData, IngredientFormValues } from "../../food/types.js";
import { IngredientForm } from "./ingredient-form.js";

const REFERENCE: FoodReferenceData = {
  nutrients: [
    { code: "energy", group: "macro", unit: "kcal", name: "Energy" },
    { code: "fat", group: "macro", unit: "g", name: "Fat" },
    { code: "iron", group: "micro", unit: "mg", name: "Iron" },
  ],
  allergens: [{ code: "milk", name: "Milk" }],
  dietTypes: [{ code: "vegan", name: "Vegan" }],
  categories: [{ code: "grains", name: "Grains" }],
};

const EMPTY: IngredientFormValues = {
  name: "",
  categoryCode: "grains",
  unitChoice: "weight",
  nutrients: {},
  allergenCodes: [],
  dietTypeCodes: [],
};

const originalMatchMedia = window.matchMedia;

const showOnPhone = () => {
  window.matchMedia = (query: string) =>
    ({
      ...originalMatchMedia(query),
      matches: query === PHONE_CHROME_MEDIA_QUERY,
    }) as MediaQueryList;
};

const renderForm = (mode: "create" | "edit" = "create") => {
  const onSubmit = vi.fn<(values: IngredientFormValues) => Promise<void>>(async () => undefined);
  render(
    <MemoryRouter>
      <IngredientForm
        mode={mode}
        initialValues={EMPTY}
        reference={REFERENCE}
        status="idle"
        onSubmit={onSubmit}
        onLeave={vi.fn()}
        archiveAction={<button data-testid="archive-slot" />}
      />
    </MemoryRouter>,
  );
  return onSubmit;
};

describe("IngredientForm", () => {
  afterEach(() => {
    cleanup();
    window.matchMedia = originalMatchMedia;
  });

  it("toggles an allergen chip", () => {
    renderForm();
    const chip = screen.getByRole("button", { name: "Milk" });
    expect(chip).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(chip);

    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("group", { name: "Allergens" })).toContainElement(chip);
  });

  it("changes the nutrition basis with the unit", () => {
    renderForm();

    fireEvent.change(screen.getByTestId("ingredient-unit-select"), {
      target: { value: "volume" },
    });

    expect(screen.getByText("Nutrition per 100 ml")).toBeInTheDocument();
  });

  it("locks the unit while editing", () => {
    renderForm("edit");

    expect(screen.getByTestId("ingredient-unit-select")).toBeDisabled();
  });

  it("opens the new category field from the Add category button", () => {
    renderForm();
    expect(screen.queryByTestId("category-add-input")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("category-add-open"));

    expect(screen.getByTestId("category-add-input")).toBeInTheDocument();
  });

  it("pins one set of actions above the tab bar on a phone", () => {
    showOnPhone();
    renderForm("edit");

    const bar = screen.getByTestId("ingredient-action-bar");
    expect(bar).toContainElement(screen.getByTestId("ingredient-save"));
    expect(bar).toContainElement(screen.getByTestId("ingredient-cancel"));
    expect(bar).not.toContainElement(screen.getByTestId("archive-slot"));
  });

  it("does not submit a form without a name", async () => {
    const onSubmit = renderForm();

    fireEvent.click(screen.getByTestId("ingredient-save"));

    await waitFor(() => expect(screen.getByText("Enter a name")).toBeInTheDocument());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits the name, the category and a checked allergen", async () => {
    const onSubmit = renderForm();

    fireEvent.change(screen.getByTestId("ingredient-name-input"), { target: { value: "Oats" } });
    fireEvent.click(screen.getByTestId("allergen-milk"));
    fireEvent.click(screen.getByTestId("ingredient-save"));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]?.at(0)).toMatchObject({
      name: "Oats",
      categoryCode: "grains",
      allergenCodes: ["milk"],
    });
  });

  it("keeps the micronutrients collapsed until the disclosure is opened", () => {
    renderForm();

    const toggle = screen.getByTestId("micronutrient-toggle");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("nutrient-iron")).not.toBeInTheDocument();

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("nutrient-iron")).toBeInTheDocument();
  });
});
