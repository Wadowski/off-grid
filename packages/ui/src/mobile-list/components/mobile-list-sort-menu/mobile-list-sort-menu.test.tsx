// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListSortMenu } from "./mobile-list-sort-menu.js";
import type { MobileListSortMenuProps } from "./types.js";

const props = (overrides: Partial<MobileListSortMenuProps> = {}): MobileListSortMenuProps => ({
  labels: { sortLabel: "test.sort" },
  testIds: { trigger: "sort-trigger", menu: "sort-menu", optionPrefix: "sort-option" },
  options: [
    { id: "updated-desc", labelTextId: "test.sortOptionUpdated" },
    { id: "title-asc", labelTextId: "test.sortOptionTitle" },
  ],
  selectedId: "updated-desc",
  onSelect: vi.fn(),
  ...overrides,
});

describe("MobileListSortMenu", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the selected option label on the trigger", () => {
    renderWithI18n(<MobileListSortMenu {...props()} />);

    expect(screen.getByTestId("sort-trigger")).toHaveTextContent("Last updated");
  });

  it("marks the selected option and passes the chosen id to onSelect", () => {
    const onSelect = vi.fn();
    renderWithI18n(<MobileListSortMenu {...props({ onSelect })} />);
    fireEvent.click(screen.getByTestId("sort-trigger"));

    expect(screen.getByTestId("sort-option-updated-desc")).toContainHTML("radio_button_checked");

    fireEvent.click(screen.getByTestId("sort-option-title-asc"));

    expect(onSelect).toHaveBeenCalledWith("title-asc");
  });
});
