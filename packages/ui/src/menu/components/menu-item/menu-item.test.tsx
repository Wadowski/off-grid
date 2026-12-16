// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MenuItem } from "./menu-item.js";

const renderItem = (props: { role?: "menuitem" | "button"; tabIndex?: number } = {}) => {
  const onSelect = vi.fn();
  renderWithI18n(
    <MenuItem
      textId="files.entryActions.open"
      icon="open_in_new"
      tone="default"
      testId="item"
      onSelect={onSelect}
      {...props}
    />,
  );
  return onSelect;
};

describe("MenuItem", () => {
  it("renders as a menu item outside the tab order by default", () => {
    renderItem();

    const item = screen.getByTestId("item");
    expect(item).toHaveAttribute("role", "menuitem");
    expect(item).toHaveAttribute("tabindex", "-1");
  });

  it("renders as a tabbable button when given the button role", () => {
    const onSelect = renderItem({ role: "button", tabIndex: 0 });

    const item = screen.getByTestId("item");
    expect(item).toHaveAttribute("role", "button");
    expect(item).toHaveAttribute("tabindex", "0");
    fireEvent.click(item);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
