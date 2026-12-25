// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ListsOutletContext } from "../../lists/types.js";
import { ListsPage } from "./lists-page.js";

const phone = vi.hoisted(() => ({ value: false }));

vi.mock("../../media/use-media-query.js", () => ({ useMediaQuery: () => phone.value }));
vi.mock("./components/lists-list-pane/lists-list-pane.js", () => ({
  ListsListPane: () => <div data-testid="lists-list-pane" />,
}));
vi.mock("./components/lists-trash-list/lists-trash-list.js", () => ({
  ListsTrashList: () => <div data-testid="lists-trash-list" />,
}));
vi.mock("./components/lists-detail-pane/components/list-detail-body/list-detail-body.js", () => ({
  ListDetailBody: () => <div data-testid="list-detail-body" />,
}));

const context = {
  rail: { status: "ready", counts: {}, refresh: vi.fn(), retry: vi.fn() },
  families: [],
  shared: {
    status: "ready",
    groups: [
      {
        sharedByUserId: "u1",
        sharedByDisplayName: "Marek Kowalski",
        lists: [
          {
            id: "l1",
            title: "Camping",
            mentions: [],
            listType: "general",
            archived: false,
            accessType: "view",
            version: 1,
            updatedAt: "2026-12-18T10:00:00.000Z",
          },
        ],
      },
    ],
    refresh: vi.fn(),
    retry: vi.fn(),
  },
} as unknown as ListsOutletContext;

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/lists" element={<Outlet context={context} />}>
          <Route path=":view/:listId?" element={<ListsPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("ListsPage on desktop", () => {
  afterEach(() => {
    cleanup();
    phone.value = false;
  });

  it("shows the list pane and the detail area with a hint", () => {
    renderAt("/lists/all");

    expect(screen.getByTestId("lists-list-pane")).toBeVisible();
    expect(screen.getByTestId("lists-detail-pane")).toHaveTextContent("Select a list");
  });

  it("shows the trash in place of the list pane for the trash view", () => {
    renderAt("/lists/trash");

    expect(screen.getByTestId("lists-trash-list")).toBeVisible();
    expect(screen.queryByTestId("lists-list-pane")).toBeNull();
  });

  it("shows the lists of the sharer for a shared view and marks the open list", () => {
    renderAt("/lists/shared-u1/l1");

    expect(screen.getByTestId("shared-list-card")).toHaveAttribute("aria-current", "true");
    expect(screen.getByTestId("shared-list-card-title")).toHaveTextContent("Camping");
    expect(screen.getByTestId("lists-detail-pane")).toHaveAttribute("data-list-id", "l1");
  });

  it("shows the list screen with its back link on a phone", () => {
    phone.value = true;

    renderAt("/lists/all");

    expect(screen.getByTestId("lists-mobile-list")).toBeVisible();
    expect(screen.getByTestId("lists-mobile-back")).toHaveAttribute("href", "/lists");
    expect(screen.getByTestId("lists-list-pane")).toBeVisible();
  });

  it("shows the trash screen on a phone", () => {
    phone.value = true;

    renderAt("/lists/trash");

    expect(screen.getByTestId("lists-mobile-trash")).toBeVisible();
    expect(screen.getByTestId("lists-trash-list")).toBeVisible();
  });

  it("shows the sharer's screen on a phone", () => {
    phone.value = true;

    renderAt("/lists/shared-u1");

    expect(screen.getByTestId("lists-mobile-shared")).toHaveTextContent("Marek Kowalski");
    expect(screen.getByTestId("lists-shared-pane")).toBeVisible();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderAt("/lists/shared-u1/l1");

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
