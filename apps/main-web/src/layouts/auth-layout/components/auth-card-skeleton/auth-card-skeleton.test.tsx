// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { AuthCardSkeleton } from "./auth-card-skeleton.js";

describe("AuthCardSkeleton", () => {
  afterEach(() => {
    cleanup();
  });

  it("is one busy status area with a single loading label", () => {
    render(<AuthCardSkeleton />);

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(screen.getByTestId("auth-card-skeleton")).toBe(status);
    expect(within(status).getAllByText("Loading…")).toHaveLength(1);
  });

  it("hides its shapes from assistive technology", () => {
    const { container } = render(<AuthCardSkeleton />);

    const shapes = container.querySelectorAll(".og-skeleton");
    expect(shapes).toHaveLength(5);
    shapes.forEach((shape) => {
      expect(shape.closest('[aria-hidden="true"]')).not.toBeNull();
    });
  });

  it("has no axe violations", async () => {
    const { container } = render(<AuthCardSkeleton />);

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});
