// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { MealIngredientLine } from "./meal-ingredient-line.js";

describe("MealIngredientLine", () => {
  it("shows the ingredient name with its quantity and unit and no action", () => {
    renderWithI18n(
      <ul>
        <MealIngredientLine name="Oats" quantityLabel="80" unitLabel="g" />
      </ul>,
    );

    expect(screen.getByText("Oats")).toBeInTheDocument();
    expect(screen.getByText("80 g")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
