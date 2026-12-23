// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChoiceChips } from "./choice-chips.js";

const choices = [
  { code: "a", label: "Alpha" },
  { code: "b", label: "Beta" },
];

describe("ChoiceChips", () => {
  it("marks the selected choices and reports the chosen code", () => {
    const onToggle = vi.fn();
    render(<ChoiceChips choices={choices} selected={["a"]} onToggle={onToggle} />);

    expect(screen.getByTestId("filter-chip-a")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByTestId("filter-chip-b"));

    expect(onToggle).toHaveBeenCalledWith("b");
  });

  it("names the chips with the given test id prefix", () => {
    render(<ChoiceChips choices={choices} selected={[]} onToggle={vi.fn()} testIdPrefix="drive" />);

    expect(screen.getByTestId("drive-a")).toHaveTextContent("Alpha");
  });
});
