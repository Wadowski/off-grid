// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { MealScreenHeader } from "./meal-screen-header.js";

describe("MealScreenHeader", () => {
  it("links back, names the page with a heading and shows its actions", () => {
    render(
      <MemoryRouter>
        <MealScreenHeader
          backTo="/meals/planner"
          backLabel="Meal planner"
          title="Porridge"
          actions={<button type="button">Save</button>}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Meal planner" })).toHaveAttribute(
      "href",
      "/meals/planner",
    );
    expect(screen.getByRole("heading", { level: 1, name: "Porridge" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });
});
