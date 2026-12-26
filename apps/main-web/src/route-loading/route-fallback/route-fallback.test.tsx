// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { RouteFallback } from "./route-fallback.js";

describe("RouteFallback", () => {
  afterEach(() => {
    cleanup();
  });

  it("announces a busy loading status with the page test id", () => {
    render(<RouteFallback variant="page" />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Loading…");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveAttribute("data-testid", "route-fallback");
  });

  it("draws the skeleton inside the page column", () => {
    render(<RouteFallback variant="page" />);
    const column = screen.getByTestId("page-column");
    expect(column.querySelector("[data-testid=route-fallback]")).not.toBeNull();
  });

  it("draws a heading line and three blocks for a page", () => {
    const { container } = render(<RouteFallback variant="page" />);
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(4);
  });

  it("draws the same number of placeholders for the card variant", () => {
    const { container } = render(<RouteFallback variant="card" />);
    expect(container.querySelectorAll(".og-skeleton")).toHaveLength(4);
  });

  it("has no axe violations", async () => {
    const { container } = render(<RouteFallback variant="card" />);
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(results.violations).toEqual([]);
  });
});
