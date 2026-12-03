// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { MobileTabBar } from "./mobile-tab-bar.js";

describe("MobileTabBar", () => {
  afterEach(() => {
    cleanup();
  });

  it("offers exactly Apps, Family and Settings", () => {
    render(
      <MemoryRouter>
        <MobileTabBar />
      </MemoryRouter>,
    );

    const bar = screen.getByTestId("mobile-tab-bar");
    const links = within(bar).getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(within(bar).getByRole("link", { name: /Apps/ })).toHaveAttribute("href", "/apps");
    expect(within(bar).getByRole("link", { name: /Family/ })).toHaveAttribute("href", "/");
    expect(within(bar).getByRole("link", { name: /Settings/ })).toHaveAttribute(
      "href",
      "/settings",
    );
  });

  it.each([
    ["/apps", "0"],
    ["/", "1"],
    ["/settings", "2"],
  ])("places the tab indicator on the tab for %s", (path, position) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <MobileTabBar />
      </MemoryRouter>,
    );

    const indicator = screen.getByTestId("mobile-tab-bar-indicator");
    expect(indicator).toHaveAttribute("aria-hidden", "true");
    expect(indicator).toHaveAttribute("data-active", "true");
    expect(indicator.style.getPropertyValue("--og-nav-index")).toBe(position);
    expect(indicator.style.getPropertyValue("--og-nav-count")).toBe("3");
  });

  it("hides the tab indicator on a route that no tab marks", () => {
    render(
      <MemoryRouter initialEntries={["/calendar/agenda"]}>
        <MobileTabBar />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("mobile-tab-bar-indicator")).toHaveAttribute("data-active", "false");
  });
});
