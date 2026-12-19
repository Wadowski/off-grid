// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { AppNav } from "./app-nav.js";

const NavWithSettingsButton = () => {
  const navigate = useNavigate();
  return (
    <>
      <button type="button" onClick={() => navigate("/settings")}>
        Go to settings
      </button>
      <AppNav />
    </>
  );
};

const indicatorOf = () => screen.getByTestId("app-nav-indicator");

describe("AppNav", () => {
  afterEach(() => {
    cleanup();
  });

  it("links to the family and calendar screens and the Meal Planner ingredients screen", () => {
    render(
      <MemoryRouter>
        <AppNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Family" })).toHaveAttribute("href", "/");
    expect(within(nav).getByRole("link", { name: "Calendar" })).toHaveAttribute(
      "href",
      "/calendar",
    );
    expect(within(nav).getByRole("link", { name: "Meal Planner" })).toHaveAttribute(
      "href",
      "/meals/ingredients",
    );
    expect(nav.querySelectorAll(".og-app-nav-item-disabled")).toHaveLength(0);
  });

  it("links to the Files screen", () => {
    render(
      <MemoryRouter>
        <AppNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Files" })).toHaveAttribute("href", "/files");
  });

  it.each(["/files", "/files/drive-1/folder-2"])("keeps the Files item active on %s", (path) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <AppNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Files" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("links to the Notes screen", () => {
    render(
      <MemoryRouter>
        <AppNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Notes" })).toHaveAttribute("href", "/notes");
  });

  it("links to the Lists screen", () => {
    render(
      <MemoryRouter>
        <AppNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Lists" })).toHaveAttribute("href", "/lists");
  });

  it.each(["/lists", "/lists/groceries"])("keeps the Lists item active on %s", (path) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <AppNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Lists" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it.each(["/notes", "/notes/personal/all"])("keeps the Notes item active on %s", (path) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <AppNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Notes" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it.each(["/calendar/agenda", "/calendar/day", "/calendar/calendars"])(
    "keeps the Calendar item active on %s",
    (path) => {
      render(
        <MemoryRouter initialEntries={[path]}>
          <AppNav />
        </MemoryRouter>,
      );

      const nav = screen.getByRole("navigation", { name: "Main navigation" });
      expect(within(nav).getByRole("link", { name: "Calendar" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    },
  );

  it("does not mark the Family item active on a calendar route", () => {
    render(
      <MemoryRouter initialEntries={["/calendar/agenda"]}>
        <AppNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Family" })).not.toHaveAttribute("aria-current");
  });

  it("places the indicator on the active item, counting disabled items in the position", () => {
    render(
      <MemoryRouter initialEntries={["/files/drive-1"]}>
        <AppNav />
      </MemoryRouter>,
    );

    const indicator = indicatorOf();
    expect(indicator).toHaveAttribute("aria-hidden", "true");
    expect(indicator).toHaveAttribute("data-active", "true");
    expect(indicator.style.getPropertyValue("--og-nav-index")).toBe("4");
    expect(indicator.style.getPropertyValue("--og-nav-count")).toBe("6");
  });

  it("hides the indicator without moving it when no item is active", () => {
    render(
      <MemoryRouter initialEntries={["/files"]}>
        <NavWithSettingsButton />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Go to settings" }));

    const indicator = indicatorOf();
    expect(indicator).toHaveAttribute("data-active", "false");
    expect(indicator.style.getPropertyValue("--og-nav-index")).toBe("4");
    expect(
      screen
        .getByRole("navigation", { name: "Main navigation" })
        .querySelector('[aria-current="page"]'),
    ).toBeNull();
  });
});
