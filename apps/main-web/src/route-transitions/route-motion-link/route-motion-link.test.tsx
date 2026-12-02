// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { RouteMotionLink } from "./route-motion-link.js";

describe("RouteMotionLink", () => {
  beforeEach(() => {
    delete document.documentElement.dataset.routeMotion;
  });

  afterEach(() => {
    cleanup();
  });

  it("marks the page change with the motion kind when followed", () => {
    render(
      <MemoryRouter>
        <RouteMotionLink to="/settings/profile" motion="slide-forward">
          Profile
        </RouteMotionLink>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Profile" }));
    expect(document.documentElement.dataset.routeMotion).toBe("slide-forward");
  });

  it("keeps the caller's click handler", () => {
    const clicks: string[] = [];
    render(
      <MemoryRouter>
        <RouteMotionLink to="/calendar/week" motion="fade" onClick={() => clicks.push("clicked")}>
          Week
        </RouteMotionLink>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Week" }));
    expect(clicks).toEqual(["clicked"]);
  });
});
