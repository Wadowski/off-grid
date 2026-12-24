// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { ListPaneNewButton } from "./list-pane-new-button.js";

describe("ListPaneNewButton", () => {
  it("shows its label and passes the press up", () => {
    const onClick = vi.fn();
    renderWithI18n(
      <ListPaneNewButton
        composing={false}
        onClick={onClick}
        labelTextId="test.newItem"
        testId="list-new"
      />,
    );

    fireEvent.click(screen.getByTestId("list-new"));

    expect(screen.getByRole("button", { name: "New item" })).toBeEnabled();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("takes only the width of its label when full width is turned off", () => {
    renderWithI18n(
      <ListPaneNewButton
        composing={false}
        onClick={vi.fn()}
        labelTextId="test.newItem"
        testId="list-new"
        fullWidth={false}
      />,
    );

    expect(screen.getByTestId("list-new")).not.toHaveStyle({ width: "100%" });
  });

  it("is busy while an item is being created", () => {
    renderWithI18n(
      <ListPaneNewButton
        composing
        onClick={vi.fn()}
        labelTextId="test.newItem"
        testId="list-new"
      />,
    );

    expect(screen.getByTestId("list-new")).toHaveAttribute("aria-busy", "true");
  });
});
