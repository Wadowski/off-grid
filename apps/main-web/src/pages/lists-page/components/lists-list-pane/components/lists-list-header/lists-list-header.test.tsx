// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ListsListHeader } from "./lists-list-header.js";
import type { ListsListHeaderProps } from "./types.js";

const props = (overrides: Partial<ListsListHeaderProps> = {}): ListsListHeaderProps => ({
  filterValue: "",
  onFilterChange: vi.fn(),
  sort: "updated",
  onSortChange: vi.fn(),
  sortDisabled: false,
  count: 28,
  countKind: "items",
  ...overrides,
});

describe("ListsListHeader", () => {
  it("shows the list count and a labelled sort control", () => {
    render(<ListsListHeader {...props()} />);

    expect(screen.getByTestId("lists-list-count")).toHaveTextContent("28 lists");
    expect(screen.getByRole("combobox", { name: "Sort" })).toBeEnabled();
  });

  it("disables the sort control and reads the result count while filtering", () => {
    render(<ListsListHeader {...props({ sortDisabled: true, count: 1, countKind: "results" })} />);

    expect(screen.getByTestId("lists-list-count")).toHaveTextContent("1 result");
    expect(screen.getByRole("combobox", { name: "Sort" })).toBeDisabled();
  });

  it("passes the filter text and the chosen sort up", () => {
    const onFilterChange = vi.fn();
    const onSortChange = vi.fn();
    render(<ListsListHeader {...props({ onFilterChange, onSortChange })} />);

    fireEvent.change(screen.getByLabelText("Filter lists"), { target: { value: "books" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Sort" }), {
      target: { value: "title" },
    });

    expect(onFilterChange).toHaveBeenCalledWith("books");
    expect(onSortChange).toHaveBeenCalledWith("title");
  });

  it("offers the sort options Updated, Created and Name", () => {
    render(<ListsListHeader {...props()} />);

    const options = screen.getAllByRole("option").map((option) => option.textContent);

    expect(options).toEqual(["Updated", "Created", "Name"]);
  });
});
