// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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

const renderForm = (
  onSubmit = vi.fn<(values: IngredientFormValues) => Promise<void>>(async () => undefined),
) => {
  render(
    <IngredientForm
      mode="create"
      initialValues={EMPTY}
      reference={REFERENCE}
      status="idle"
      onSubmit={onSubmit}
      onLeave={vi.fn()}
    />,
  );
  return onSubmit;
};

describe("IngredientForm", () => {
  afterEach(() => {
    cleanup();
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
