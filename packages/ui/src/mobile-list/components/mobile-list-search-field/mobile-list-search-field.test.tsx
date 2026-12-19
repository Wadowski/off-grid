// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListSearchField } from "./mobile-list-search-field.js";
import type { MobileListSearchFieldProps } from "./types.js";

const props = (
  overrides: Partial<MobileListSearchFieldProps> = {},
): MobileListSearchFieldProps => ({
  labels: { searchLabel: "test.filterLabel", clear: "test.clearFilter" },
  testIds: { input: "search-input", clear: "search-clear" },
  value: "",
  maxLength: 80,
  placeholder: "Search here",
  onChange: vi.fn(),
  ...overrides,
});

describe("MobileListSearchField", () => {
  it("reports typed text through onChange", () => {
    const onChange = vi.fn();
    renderWithI18n(<MobileListSearchField {...props({ onChange })} />);

    fireEvent.change(screen.getByTestId("search-input"), { target: { value: "soup" } });

    expect(onChange).toHaveBeenCalledWith("soup");
  });

  it("shows the clear button only when there is text, and clears it", () => {
    const onChange = vi.fn();
    const { rerender } = renderWithI18n(<MobileListSearchField {...props({ onChange })} />);

    expect(screen.queryByTestId("search-clear")).toBeNull();

    rerender(<MobileListSearchField {...props({ value: "soup", onChange })} />);
    fireEvent.click(screen.getByTestId("search-clear"));

    expect(onChange).toHaveBeenCalledWith("");
  });
});
