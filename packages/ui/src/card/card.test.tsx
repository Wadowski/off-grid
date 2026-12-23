// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card } from "./card.js";

describe("Card", () => {
  it("renders its children on the surface colour token", () => {
    render(
      <Card>
        <p>Family summary</p>
      </Card>,
    );

    expect(screen.getByText("Family summary").parentElement).toHaveAttribute(
      "style",
      expect.stringContaining("var(--og-color-surface)"),
    );
  });

  it("draws a flat bordered surface for the outlined variant", () => {
    render(
      <Card variant="outlined">
        <p>Ingredients</p>
      </Card>,
    );

    const card = screen.getByText("Ingredients").parentElement;
    expect(card?.getAttribute("style")).toContain("var(--og-color-surface-2)");
    expect(card?.getAttribute("style")).not.toContain("box-shadow");
  });

  it("is a named section when a heading labels it", () => {
    render(
      <Card labelledBy="card-heading" testId="steps-card">
        <h2 id="card-heading">Steps</h2>
      </Card>,
    );

    expect(screen.getByRole("region", { name: "Steps" })).toBe(screen.getByTestId("steps-card"));
  });
});
