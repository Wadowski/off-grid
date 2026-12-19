// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListViewToggle } from "./mobile-list-view-toggle.js";

const options = [
  { value: "grid" as const, icon: "grid_view", ariaLabelTextId: "test.shared" as const },
  { value: "list" as const, icon: "view_list", ariaLabelTextId: "test.untitled" as const },
];

describe("MobileListViewToggle", () => {
  it("reports the option the person picks", () => {
    const onChange = vi.fn();
    renderWithI18n(
      <MobileListViewToggle
        labelTextId="test.sort"
        options={options}
        value="grid"
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByTestId("segmented-option-list"));

    expect(onChange).toHaveBeenCalledWith("list");
  });
});
