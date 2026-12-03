// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { appNavItems, mobileTabItems } from "../../navigation.js";
import { useActiveNavIndex } from "./use-active-nav-index.js";

const indexFor = (path: string, items = appNavItems) => {
  const wrapper = ({ children }: { readonly children: ReactNode }) =>
    createElement(MemoryRouter, { initialEntries: [path] }, children);
  return renderHook(() => useActiveNavIndex(items), { wrapper }).result.current;
};

// appNavItems: 0 Family, 1 Calendar, 2 Notes (no path), 3 Smart lists (no path),
// 4 Files, 5 Meals (no path).
describe("useActiveNavIndex", () => {
  it.each([
    ["/", 0],
    ["/calendar/week", 1],
    ["/calendar", 1],
    ["/files/d1/f2", 4],
    ["/files", 4],
  ])("marks the item for %s at index %i", (path, expected) => {
    expect(indexFor(path)).toBe(expected);
  });

  it("matches the Family item only on its exact path", () => {
    expect(indexFor("/calendar/agenda")).toBe(1);
    expect(indexFor("/files/drive-1")).toBe(4);
  });

  it.each(["/settings", "/apps"])("returns -1 for the sidebar on %s", (path) => {
    expect(indexFor(path)).toBe(-1);
  });

  it("gives the tab bar positions 0 for Apps, 1 for Family and 2 for Settings", () => {
    expect(indexFor("/apps", mobileTabItems)).toBe(0);
    expect(indexFor("/", mobileTabItems)).toBe(1);
    expect(indexFor("/settings", mobileTabItems)).toBe(2);
  });

  it("returns -1 on a route that no tab marks", () => {
    expect(indexFor("/calendar/agenda", mobileTabItems)).toBe(-1);
  });
});
