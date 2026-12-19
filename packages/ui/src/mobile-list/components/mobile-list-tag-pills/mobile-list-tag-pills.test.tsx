// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListTagPills } from "./mobile-list-tag-pills.js";

describe("MobileListTagPills", () => {
  it("renders one pill per tag and reports the tag that was pressed", () => {
    const onToggle = vi.fn();
    renderWithI18n(
      <MobileListTagPills
        testId="tag-pills"
        pillTestIdPrefix="tag-pill"
        tags={[
          { tag: "food", count: 2 },
          { tag: "home", count: 1 },
        ]}
        selectedTags={["food"]}
        onToggle={onToggle}
      />,
    );

    expect(screen.getByTestId("tag-pills")).toBeInTheDocument();
    expect(screen.getByTestId("tag-pill-food")).toHaveTextContent("#food");

    fireEvent.click(screen.getByTestId("tag-pill-home"));

    expect(onToggle).toHaveBeenCalledWith("home");
  });
});
