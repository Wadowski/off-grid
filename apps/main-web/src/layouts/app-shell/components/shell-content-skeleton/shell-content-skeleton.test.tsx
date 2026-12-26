// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import { cleanup, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { ShellContentSkeleton } from "./shell-content-skeleton.js";

describe("ShellContentSkeleton", () => {
  afterEach(() => {
    cleanup();
  });

  it("is one busy status area with a single loading label", () => {
    render(<ShellContentSkeleton />);

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(screen.getByTestId("shell-content-skeleton")).toBe(status);
    expect(within(status).getAllByText("Loading…")).toHaveLength(1);
  });

  it("hides its shapes from assistive technology", () => {
    const { container } = render(<ShellContentSkeleton />);

    const shapes = container.querySelectorAll(".og-skeleton");
    expect(shapes.length).toBeGreaterThan(0);
    shapes.forEach((shape) => {
      expect(shape.closest('[aria-hidden="true"]')).not.toBeNull();
    });
  });

  it("has the shared page column width and never claims the page column test id", () => {
    render(<ShellContentSkeleton />);

    expect(screen.getByTestId("shell-content-skeleton").parentElement?.style.maxWidth).toBe(
      tokens.size.pageColumn,
    );
    expect(screen.queryByTestId("page-column")).not.toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = render(<ShellContentSkeleton />);

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});
