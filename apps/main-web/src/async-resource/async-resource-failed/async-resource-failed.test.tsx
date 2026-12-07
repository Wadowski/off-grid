// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AsyncResourceFailed } from "./async-resource-failed.js";

describe("AsyncResourceFailed", () => {
  it("announces the given error text as an alert with a Try again button", () => {
    render(<AsyncResourceFailed errorTextId="asyncResource.failed" onRetry={vi.fn()} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong. Try again.");
    expect(screen.getByRole("button", { name: "Try again" })).toHaveAttribute(
      "data-testid",
      "async-resource-retry",
    );
  });

  it("calls the retry handler when Try again is pressed", () => {
    const onRetry = vi.fn();
    render(<AsyncResourceFailed errorTextId="asyncResource.failed" onRetry={onRetry} />);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
