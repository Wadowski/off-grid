// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NotesListEmpty } from "./notes-list-empty.js";

describe("NotesListEmpty", () => {
  it("shows the title and hint of an empty collection", () => {
    render(<NotesListEmpty variant="collection" />);

    expect(screen.getByTestId("notes-list-empty")).toHaveTextContent("No notes here yet");
    expect(screen.getByTestId("notes-list-empty")).toHaveTextContent(
      "Notes you write here will show up in this list.",
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("offers a clear-filter button that calls the handler when no note matches", () => {
    const onClearFilter = vi.fn();
    render(<NotesListEmpty variant="noMatch" onClearFilter={onClearFilter} />);

    expect(screen.getByTestId("notes-list-empty")).toHaveTextContent(
      "No notes match your filter",
    );
    fireEvent.click(screen.getByTestId("notes-list-clear-filter"));

    expect(onClearFilter).toHaveBeenCalledTimes(1);
  });
});
