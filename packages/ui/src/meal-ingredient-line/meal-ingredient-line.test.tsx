// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { MealIngredientLine } from "./meal-ingredient-line.js";

const renderLine = (onRemove?: () => void) =>
  renderWithI18n(
    <ul>
      <MealIngredientLine name="Oats" quantityLabel="80" unitLabel="g" onRemove={onRemove} />
    </ul>,
  );

describe("MealIngredientLine", () => {
  it("shows the ingredient name with its quantity and unit", () => {
    renderLine();

    expect(screen.getByText("Oats")).toBeInTheDocument();
    expect(screen.getByText("80 g")).toBeInTheDocument();
  });

  it("offers a remove action when it can be removed", () => {
    const onRemove = vi.fn();
    renderLine(onRemove);

    fireEvent.click(screen.getByRole("button", { name: "Remove ingredient" }));

    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("offers no remove action when it is read only", () => {
    renderLine();

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
