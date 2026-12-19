// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListFiltersButton } from "./mobile-list-filters-button.js";

describe("MobileListFiltersButton", () => {
  it("opens the filters when pressed", () => {
    const onClick = vi.fn();
    renderWithI18n(
      <MobileListFiltersButton
        labelTextId="test.filterLabel"
        testId="filters"
        active={false}
        onClick={onClick}
      />,
    );

    fireEvent.click(screen.getByTestId("filters"));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("marks the button with a dot while a filter is active", () => {
    const { container, rerender } = renderWithI18n(
      <MobileListFiltersButton
        labelTextId="test.filterLabel"
        testId="filters"
        active={false}
        onClick={vi.fn()}
      />,
    );

    expect(container.querySelector('span[aria-hidden="true"]:not([data-icon])')).toBeNull();

    rerender(
      <MobileListFiltersButton
        labelTextId="test.filterLabel"
        testId="filters"
        active
        onClick={vi.fn()}
      />,
    );

    expect(container.querySelector('span[aria-hidden="true"]:not([data-icon])')).not.toBeNull();
  });
});
