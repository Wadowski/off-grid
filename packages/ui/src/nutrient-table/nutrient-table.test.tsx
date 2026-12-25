// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NutrientTable } from "./nutrient-table.js";

describe("NutrientTable", () => {
  it("heads each column and row so values are read with their names", () => {
    render(
      <NutrientTable
        nameLabel="Nutrient"
        columns={[
          { id: "total", label: "Week" },
          { id: "average", label: "A day" },
        ]}
        rows={[{ id: "salt", name: "Salt", values: ["18 g", "3.0 g"] }]}
      />,
    );

    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "Nutrient",
      "Week",
      "A day",
    ]);
    expect(screen.getByRole("rowheader", { name: "Salt" })).toBeInTheDocument();
    expect(screen.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["18 g", "3.0 g"]);
  });
});
