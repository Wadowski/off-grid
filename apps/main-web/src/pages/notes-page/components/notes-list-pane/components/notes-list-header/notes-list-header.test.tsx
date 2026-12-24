// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NotesListHeader } from "./notes-list-header.js";
import type { NotesListHeaderProps } from "./types.js";

const props = (overrides: Partial<NotesListHeaderProps> = {}): NotesListHeaderProps => ({
  title: "All Notes",
  action: null,
  filterValue: "",
  onFilterChange: vi.fn(),
  sort: "updated",
  onSortChange: vi.fn(),
  sortDisabled: false,
  count: 28,
  countKind: "items",
  ...overrides,
});

describe("NotesListHeader", () => {
  it("shows the item count and a labelled sort control", () => {
    render(<NotesListHeader {...props()} />);

    expect(screen.getByTestId("notes-list-count")).toHaveTextContent("28 items");
    expect(screen.getByRole("combobox", { name: "Sort" })).toBeEnabled();
  });

  it("disables the sort control and reads the result count while filtering", () => {
    render(<NotesListHeader {...props({ sortDisabled: true, count: 12, countKind: "results" })} />);

    expect(screen.getByTestId("notes-list-count")).toHaveTextContent("12 results");
    expect(screen.getByRole("combobox", { name: "Sort" })).toBeDisabled();
  });

  it("passes the filter text changes up", () => {
    const onFilterChange = vi.fn();
    render(<NotesListHeader {...props({ onFilterChange })} />);

    fireEvent.change(screen.getByLabelText("Filter notes"), { target: { value: "lasagne" } });

    expect(onFilterChange).toHaveBeenCalledWith("lasagne");
  });

  it("passes the chosen sort up", () => {
    const onSortChange = vi.fn();
    render(<NotesListHeader {...props({ onSortChange })} />);

    fireEvent.change(screen.getByRole("combobox", { name: "Sort" }), {
      target: { value: "title" },
    });

    expect(onSortChange).toHaveBeenCalledWith("title");
  });
});
