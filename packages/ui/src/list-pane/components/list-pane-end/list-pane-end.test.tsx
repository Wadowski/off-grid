// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { ListPaneEnd } from "./list-pane-end.js";
import type { ListPaneEndProps } from "./types.js";

const props = (overrides: Partial<ListPaneEndProps> = {}): ListPaneEndProps => ({
  hasMore: true,
  isLoadingMore: false,
  loadMoreFailed: false,
  onLoadMore: vi.fn(),
  labels: {
    loadingMore: "test.loadingMore",
    loadMoreFailed: "test.loadMoreFailed",
    loadMore: "test.loadMore",
    retry: "test.retry",
  },
  testIds: { loadingMore: "list-loading", end: "list-end", retry: "list-retry" },
  ...overrides,
});

describe("ListPaneEnd", () => {
  it("shows a load more button when more items exist and view observing is unavailable", () => {
    const onLoadMore = vi.fn();
    renderWithI18n(<ListPaneEnd {...props({ onLoadMore })} />);

    fireEvent.click(screen.getByRole("button", { name: "Load more" }));

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it("shows a status line while more items load", () => {
    renderWithI18n(<ListPaneEnd {...props({ isLoadingMore: true })} />);

    expect(screen.getByTestId("list-loading")).toHaveTextContent("Loading more");
  });

  it("shows the failure with a retry that calls the handler", () => {
    const onLoadMore = vi.fn();
    renderWithI18n(<ListPaneEnd {...props({ loadMoreFailed: true, onLoadMore })} />);

    fireEvent.click(screen.getByTestId("list-retry"));

    expect(screen.getByRole("alert")).toHaveTextContent("Could not load more");
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it("renders nothing when every item is loaded", () => {
    renderWithI18n(<ListPaneEnd {...props({ hasMore: false })} />);

    expect(screen.queryByTestId("list-end")).toBeNull();
  });
});
