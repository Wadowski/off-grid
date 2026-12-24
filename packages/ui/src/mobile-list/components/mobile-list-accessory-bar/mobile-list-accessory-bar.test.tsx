// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../../../../test/render-with-i18n.js";
import { MobileListAccessoryBar } from "./mobile-list-accessory-bar.js";
import { mobileListAccessoryBarStyle } from "./styles.js";
import type { MobileListAccessoryBarProps } from "./types.js";

const props = (
  overrides: Partial<MobileListAccessoryBarProps> = {},
): MobileListAccessoryBarProps => ({
  labels: { count: "test.itemCount", compose: "test.newItem" },
  testIds: { bar: "bar", count: "count", compose: "compose" },
  count: 4,
  composable: true,
  composing: false,
  bottomOffset: "4.5rem",
  onCompose: vi.fn(),
  ...overrides,
});

describe("MobileListAccessoryBar", () => {
  it("shows the item count and composes when the compose button is pressed", () => {
    const onCompose = vi.fn();
    renderWithI18n(<MobileListAccessoryBar {...props({ onCompose })} />);

    expect(screen.getByTestId("count")).toHaveTextContent("4 items");
    fireEvent.click(screen.getByTestId("compose"));

    expect(onCompose).toHaveBeenCalledTimes(1);
  });

  it("shows a labelled compose button and still announces the count", () => {
    renderWithI18n(<MobileListAccessoryBar {...props({ composeTextId: "test.newItem" })} />);

    expect(screen.getByRole("button", { name: "New item" })).toBeInTheDocument();
    expect(screen.getByTestId("count")).toHaveAttribute("aria-live", "polite");
  });

  it("hides the compose button when the list cannot take new items", () => {
    renderWithI18n(<MobileListAccessoryBar {...props({ composable: false })} />);

    expect(screen.queryByTestId("compose")).toBeNull();
  });

  it("sits the bar above the given bottom offset and the safe area", () => {
    expect(mobileListAccessoryBarStyle("4.5rem").bottom).toBe(
      "calc(4.5rem + env(safe-area-inset-bottom))",
    );
    expect(mobileListAccessoryBarStyle("4.5rem").position).toBe("sticky");
  });
});
