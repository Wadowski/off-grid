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

  it("draws a border instead of a shadow when outlined", () => {
    render(
      <Card variant="outlined">
        <p>Details</p>
      </Card>,
    );

    const card = screen.getByText("Details").parentElement;
    expect(card?.getAttribute("style")).toContain("var(--og-color-surface-2)");
    expect(card?.getAttribute("style")).not.toContain("box-shadow");
  });
});
