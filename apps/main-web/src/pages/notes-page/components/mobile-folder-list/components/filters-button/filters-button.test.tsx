// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FiltersButton } from "./filters-button.js";

const renderFiltersButton = ({ active = false, onClick = vi.fn() } = {}) =>
  render(<FiltersButton active={active} onClick={onClick} />);

const accentDotOf = (button: HTMLElement) =>
  button.querySelector('span[aria-hidden="true"]:not([data-icon])');

describe("FiltersButton", () => {
  afterEach(() => {
    cleanup();
  });

  it("is labelled Filters and is a single icon button", () => {
    renderFiltersButton();

    const button = screen.getByTestId("list-filters");

    expect(button).toHaveAccessibleName("Filters");
    expect(button.querySelector('[data-icon="tune"]')).not.toBeNull();
  });

  it("shows the accent dot only when the open to-dos filter is active", () => {
    const { unmount } = renderFiltersButton({ active: false });

    expect(accentDotOf(screen.getByTestId("list-filters"))).toBeNull();

    unmount();
    renderFiltersButton({ active: true });

    expect(accentDotOf(screen.getByTestId("list-filters"))).not.toBeNull();
  });

  it("calls onClick when pressed", () => {
    const onClick = vi.fn();
    renderFiltersButton({ onClick });

    fireEvent.click(screen.getByTestId("list-filters"));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
