// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { appShellCss } from "../../styles.js";
import { useHidePhoneChrome } from "../../phone-chrome/use-hide-phone-chrome.js";
import { AppShellFrame } from "./app-shell-frame.js";

const HidesChrome = () => {
  useHidePhoneChrome(true);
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

  it("leaves data-chrome unset while the phone chrome is shown", () => {
    const { container } = renderFrame();
    expect(container.querySelector("[data-chrome]")).toBeNull();
  });

  it("sets data-chrome to hidden while the phone chrome is hidden", () => {
    const { container } = renderFrame(<HidesChrome />);
    expect(container.querySelector('[data-chrome="hidden"]')).not.toBeNull();
    expect(appShellCss).toContain('[data-chrome="hidden"] .og-tab-bar');
  });
});
