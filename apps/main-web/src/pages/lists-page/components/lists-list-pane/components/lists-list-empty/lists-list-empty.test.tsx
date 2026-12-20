// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ListsListEmpty } from "./lists-list-empty.js";

describe("ListsListEmpty", () => {
  it("explains an empty collection", () => {
    render(<ListsListEmpty variant="collection" />);

    expect(screen.getByTestId("lists-list-empty")).toHaveTextContent("No lists here yet");
    expect(screen.getByTestId("lists-list-empty")).toHaveTextContent(
      "Lists you create here will show up in this list.",
    );
  });

  it("explains an empty trash", () => {
    render(<ListsListEmpty variant="trash" />);

    expect(screen.getByTestId("lists-list-empty")).toHaveTextContent("Trash is empty");
    expect(screen.getByTestId("lists-list-empty")).toHaveTextContent(
      "Deleted lists stay here for a while.",
    );
  });

  it("offers to clear the filter when nothing matches", () => {
    const onClearFilter = vi.fn();
    render(<ListsListEmpty variant="noMatch" onClearFilter={onClearFilter} />);

    expect(screen.getByTestId("lists-list-empty")).toHaveTextContent("No lists match your filter");
    fireEvent.click(screen.getByTestId("lists-list-clear-filter"));

    expect(onClearFilter).toHaveBeenCalledTimes(1);
  });
});
