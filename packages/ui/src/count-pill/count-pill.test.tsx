// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { CountPill } from "./count-pill.js";

describe("CountPill", () => {
  it("shows the count", () => {
    renderWithI18n(<CountPill count={3} />);

    expect(screen.getByTestId("count-pill")).toHaveTextContent("3");
  });

  it("is a rounded pill on the high surface with a mono font and token colours only", () => {
    renderWithI18n(<CountPill count={3} />);

    const pill = screen.getByTestId("count-pill");
    expect(pill.style.borderRadius).toBe("var(--og-radius-full)");
    expect(pill.style.background).toBe("var(--og-color-surface-high)");
    expect(pill.style.fontFamily).toBe("var(--og-font-family-mono)");
  });

  it("uses the accent foreground colour when selected", () => {
    renderWithI18n(<CountPill count={3} selected />);

    expect(screen.getByTestId("count-pill").style.color).toBe("var(--og-color-accent-fg)");
  });
});
