// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ListsLayout } from "./lists-layout.js";

const phone = vi.hoisted(() => ({ value: false }));

vi.mock("../../media/use-media-query.js", () => ({ useMediaQuery: () => phone.value }));
vi.mock("../../lists/use-lists-rail.js", () => ({
  useListsRail: () => ({
    status: "ready",
    counts: { all: 1, general: 1, shopping: 0, personal: 1, families: [], trash: 0 },
    refresh: vi.fn(),
    retry: vi.fn(),
  }),
}));
vi.mock("../../list-shares/use-list-shared-with-me.js", () => ({
  useListSharedWithMe: () => ({ status: "ready", groups: [], refresh: vi.fn(), retry: vi.fn() }),
}));

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/lists" element={<ListsLayout />}>
          <Route path=":view/:listId?" element={<div data-testid="page" />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("ListsLayout", () => {
  afterEach(() => {
    cleanup();
    phone.value = false;
  });

  it("shows the rail next to the page on a desktop screen", () => {
    renderAt("/lists/shopping");

    expect(screen.getByTestId("lists-rail")).toBeVisible();
    expect(screen.getByTestId("rail-shopping")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("page")).toBeVisible();
  });

  it("sends an unknown view to all lists", () => {
    renderAt("/lists/nonsense");

    expect(screen.getByTestId("rail-all")).toHaveAttribute("aria-current", "page");
  });

  it("sends a family the person does not belong to to all lists", () => {
    renderAt("/lists/family-f9");

    expect(screen.getByTestId("rail-all")).toHaveAttribute("aria-current", "page");
  });

  it("shows only the heading and the shared lists on a phone", () => {
    phone.value = true;

    renderAt("/lists/all");

    expect(screen.queryByTestId("lists-rail")).toBeNull();
    expect(screen.getByRole("heading", { name: "Lists" })).toBeVisible();
    expect(screen.getByTestId("lists-shared-with-me")).toBeVisible();
  });
});
