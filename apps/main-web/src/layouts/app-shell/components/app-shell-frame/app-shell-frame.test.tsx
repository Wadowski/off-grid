// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { appShellCss } from "../../styles.js";
import { useHidePhoneTabBar } from "../../phone-chrome/use-hide-phone-tab-bar.js";
import { AppShellFrame } from "./app-shell-frame.js";

const HidesTabBar = () => {
  useHidePhoneTabBar(true);
  return null;
};

const renderFrame = (children: ReactNode = null) =>
  render(
    <MemoryRouter>
      <AppShellFrame user={undefined} families={[]}>
        {children}
      </AppShellFrame>
    </MemoryRouter>,
  );

describe("AppShellFrame", () => {
  afterEach(() => cleanup());

  it("leaves data-tab-bar unset while the tab bar is shown", () => {
    const { container } = renderFrame();
    expect(container.querySelector("[data-tab-bar]")).toBeNull();
    expect(container.querySelector(".og-header")).not.toBeNull();
  });

  it("sets data-tab-bar to hidden while the tab bar is hidden and keeps the header", () => {
    const { container } = renderFrame(<HidesTabBar />);
    expect(container.querySelector('[data-tab-bar="hidden"]')).not.toBeNull();
    expect(container.querySelector(".og-header")).not.toBeNull();
    expect(appShellCss).toContain('[data-tab-bar="hidden"] .og-tab-bar');
  });
});
