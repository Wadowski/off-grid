// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChunkLoadFailed } from "./chunk-load-failed.js";

describe("ChunkLoadFailed", () => {
  afterEach(() => {
    cleanup();
  });

  it("announces the failure in an alert", () => {
    render(<ChunkLoadFailed onRetry={vi.fn()} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-testid", "chunk-load-failed");
    expect(alert).toHaveTextContent("This page could not be loaded.");
  });

  it("calls the retry when the retry button is pressed", () => {
    const onRetry = vi.fn();
    render(<ChunkLoadFailed onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("has no axe violations", async () => {
    const { container } = render(<ChunkLoadFailed onRetry={vi.fn()} />);
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(results.violations).toEqual([]);
  });
});
