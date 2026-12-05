// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AsyncResource } from "../types.js";
import { AsyncResourceView } from "./async-resource-view.js";
import type { AsyncResourceViewProps } from "./types.js";

const buildProps = (
  resource: AsyncResource<string[]>,
  overrides: Partial<AsyncResourceViewProps<string[]>> = {},
): AsyncResourceViewProps<string[]> => ({
  resource,
  skeleton: <p data-testid="skeleton-node">Loading list</p>,
  isEmpty: (items) => items.length === 0,
  empty: <p data-testid="empty-node">Nothing here yet</p>,
  errorTextId: "asyncResource.failed",
  onRetry: vi.fn(),
  children: (items) => (
    <ul data-testid="items-node">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  ),
  ...overrides,
});

const renderView = (
  resource: AsyncResource<string[]>,
  overrides: Partial<AsyncResourceViewProps<string[]>> = {},
) => render(<AsyncResourceView {...buildProps(resource, overrides)} />);

describe("AsyncResourceView", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the skeleton while loading", () => {
    renderView({ status: "loading" });
    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(screen.getByTestId("skeleton-node")).toBeInTheDocument();
    expect(screen.queryByTestId("items-node")).not.toBeInTheDocument();
  });

  it("renders children with the data when ready and not empty", () => {
    renderView({ status: "ready", data: ["Garden"] });

    expect(screen.getByTestId("items-node")).toHaveTextContent("Garden");
    expect(screen.queryByTestId("skeleton-node")).not.toBeInTheDocument();
  });

  it("shows the empty node when ready data is empty", () => {
    renderView({ status: "ready", data: [] });

    expect(screen.getByTestId("empty-node")).toBeInTheDocument();
    expect(screen.queryByTestId("items-node")).not.toBeInTheDocument();
  });

  it("renders children for empty data when no isEmpty check is given", () => {
    renderView({ status: "ready", data: [] }, { isEmpty: undefined });

    expect(screen.getByTestId("items-node")).toBeInTheDocument();
    expect(screen.queryByTestId("empty-node")).not.toBeInTheDocument();
  });

  it("shows the failed state with its catalog text and a retry button", () => {
    renderView({ status: "failed" });

    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong. Try again.");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("calls onRetry when the retry button is pressed", () => {
    const onRetry = vi.fn();
    renderView({ status: "failed" }, { onRetry });

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("does not show the skeleton when the content arrives inside the delay", () => {
    const { rerender } = renderView({ status: "loading" });

    act(() => {
      vi.advanceTimersByTime(40);
    });
    rerender(<AsyncResourceView {...buildProps({ status: "ready", data: ["Garden"] })} />);

    expect(screen.queryByTestId("skeleton-node")).not.toBeInTheDocument();
    expect(screen.getByTestId("items-node")).toBeInTheDocument();
  });
});
