// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NutrientTile } from "./nutrient-tile.js";

describe("NutrientTile", () => {
  it("shows the label, the value and every detail", () => {
    render(
      <NutrientTile
        label="Protein"
        value="294 g"
        details={[
          { id: "average", content: "49 g a day on average" },
          { id: "fiber", content: "Fiber: 85 g" },
        ]}
        testId="protein-tile"
      />,
    );

    expect(screen.getByTestId("protein-tile")).toHaveTextContent(
      "Protein294 g49 g a day on averageFiber: 85 g",
    );
  });

  it("works without details", () => {
    render(<NutrientTile label="Fat" value="—" testId="fat-tile" />);

    expect(screen.getByTestId("fat-tile")).toHaveTextContent("Fat—");
  });
});
