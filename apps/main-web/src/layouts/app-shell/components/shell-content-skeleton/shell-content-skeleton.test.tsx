// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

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

    const shapes = container.querySelectorAll(".og-pulse");
    expect(shapes.length).toBeGreaterThan(0);
    shapes.forEach((shape) => {
      expect(shape.closest('[aria-hidden="true"]')).not.toBeNull();
    });
  });

  it("sits in the shared page column", () => {
    render(<ShellContentSkeleton />);

    expect(screen.getByTestId("page-column")).toContainElement(
      screen.getByTestId("shell-content-skeleton"),
    );
  });

  it("has no axe violations", async () => {
    const { container } = render(<ShellContentSkeleton />);

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});
