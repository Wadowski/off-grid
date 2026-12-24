// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { ListPaneHeader } from "./list-pane-header.js";
import type { ListPaneHeaderProps } from "./types.js";

const props = (overrides: Partial<ListPaneHeaderProps> = {}): ListPaneHeaderProps => ({
  labels: {
    filter: "test.filterLabel",
    sort: "test.sort",
    itemCount: "test.itemCount",
    resultCount: "test.resultCount",
  },
  testIds: { filter: "list-filter", sort: "list-sort", count: "list-count" },
  filterPlaceholder: "Filter",
  filterValue: "",
  onFilterChange: vi.fn(),
  sort: "updated",
  sortOptions: [
    { value: "updated", labelTextId: "test.sortOptionUpdated" },
    { value: "title", labelTextId: "test.sortOptionTitle" },
  ],
  onSortChange: vi.fn(),
  sortDisabled: false,
  count: 28,
  countKind: "items",
  ...overrides,
});

describe("ListPaneHeader", () => {
  it("shows the item count and a labelled sort control", () => {
    renderWithI18n(<ListPaneHeader {...props()} />);

    expect(screen.getByTestId("list-count")).toHaveTextContent("28 items");
    expect(screen.getByRole("combobox", { name: "Sort" })).toBeEnabled();
  });

  it("disables the sort control and reads the result count while filtering", () => {
    renderWithI18n(
      <ListPaneHeader {...props({ sortDisabled: true, count: 12, countKind: "results" })} />,
    );

    expect(screen.getByTestId("list-count")).toHaveTextContent("12 results");
    expect(screen.getByRole("combobox", { name: "Sort" })).toBeDisabled();
  });

  it("shows the given title and action above the filter when a heading is passed", () => {
    renderWithI18n(
      <ListPaneHeader
        {...props({ heading: { title: "All Notes", action: <button type="button">Add</button> } })}
      />,
    );

    expect(screen.getByText("All Notes")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Sort" })).toBeEnabled();
    expect(screen.getByTestId("list-count")).toHaveTextContent("28 items");
  });

  it("hides the count while it is not known", () => {
    renderWithI18n(<ListPaneHeader {...props({ count: null })} />);

    expect(screen.queryByTestId("list-count")).toBeNull();
  });

  it("passes the filter text changes up", () => {
    const onFilterChange = vi.fn();
    renderWithI18n(<ListPaneHeader {...props({ onFilterChange })} />);

    fireEvent.change(screen.getByLabelText("Filter items"), { target: { value: "lasagne" } });

    expect(onFilterChange).toHaveBeenCalledWith("lasagne");
  });

  it("passes the chosen sort up", () => {
    const onSortChange = vi.fn();
    renderWithI18n(<ListPaneHeader {...props({ onSortChange })} />);

    fireEvent.change(screen.getByRole("combobox", { name: "Sort" }), {
      target: { value: "title" },
    });

    expect(onSortChange).toHaveBeenCalledWith("title");
  });
});
