// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { ListPaneEmpty } from "./list-pane-empty.js";

describe("ListPaneEmpty", () => {
  it("shows the title and hint of an empty list", () => {
    renderWithI18n(
      <ListPaneEmpty
        testId="list-empty"
        titleTextId="test.emptyTitle"
        hintTextId="test.emptyHint"
      />,
    );

    expect(screen.getByTestId("list-empty")).toHaveTextContent("Nothing here");
    expect(screen.getByTestId("list-empty")).toHaveTextContent("Items appear here.");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("offers an action that calls its handler", () => {
    const onClick = vi.fn();
    renderWithI18n(
      <ListPaneEmpty
        testId="list-empty"
        titleTextId="test.noMatchTitle"
        action={{ textId: "test.clearFilter", testId: "list-clear", onClick }}
      />,
    );

    expect(screen.getByTestId("list-empty")).toHaveTextContent("No match");
    fireEvent.click(screen.getByTestId("list-clear"));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
