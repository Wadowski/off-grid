// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ListsOutletContext } from "../../lists/types.js";
import { ListsCollectionsPage } from "./lists-collections-page.js";

const COUNTS = {
  all: 7,
  general: 2,
  shopping: 3,
  personal: 4,
  trash: 1,
  families: [{ familyId: "f1", count: 5 }],
};

const contextWith = (overrides: Record<string, unknown>) =>
  ({
    rail: { status: "ready", counts: COUNTS, refresh: vi.fn(), retry: vi.fn() },
    families: [{ id: "f1", name: "Kowalski" }],
    shared: {
      status: "ready",
      groups: [
        {
          sharedByUserId: "u1",
          sharedByDisplayName: "Marek Kowalski",
          lists: [{ id: "l1" }, { id: "l2" }],
        },
      ],
      refresh: vi.fn(),
      retry: vi.fn(),
    },
    ...overrides,
  }) as unknown as ListsOutletContext;

const renderWith = (context: ListsOutletContext) =>
  render(
    <MemoryRouter initialEntries={["/lists"]}>
      <Routes>
        <Route path="/lists" element={<Outlet context={context} />}>
          <Route index element={<ListsCollectionsPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("ListsCollectionsPage", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the collections with their counts and links to their views", () => {
    renderWith(contextWith({}));

    expect(screen.getByTestId("lists-collection-row-general")).toHaveAttribute(
      "href",
      "/lists/general",
    );
    expect(screen.getByTestId("lists-collection-row-general")).toHaveTextContent("2");
    expect(screen.getByTestId("lists-collection-row-shopping")).toHaveTextContent("3");
    expect(screen.getByTestId("lists-collection-row-personal")).toHaveTextContent("4");
    expect(screen.getByTestId("lists-collection-row-family-f1")).toHaveTextContent("5");
    expect(screen.getByTestId("lists-collection-row-shared-u1")).toHaveAttribute(
      "href",
      "/lists/shared-u1",
    );
    expect(screen.getByTestId("lists-collections-row-trash")).toHaveAttribute(
      "href",
      "/lists/trash",
    );
  });

  it("shows a skeleton while the collections load", () => {
    renderWith(
      contextWith({
        rail: { status: "loading", counts: COUNTS, refresh: vi.fn(), retry: vi.fn() },
      }),
    );

    expect(screen.getByTestId("lists-collections-skeleton")).toBeVisible();
    expect(screen.queryByTestId("lists-collection-row-personal")).toBeNull();
  });

  it("shows an error and retries loading the collections", () => {
    const retry = vi.fn();
    renderWith(
      contextWith({ rail: { status: "failed", counts: COUNTS, refresh: vi.fn(), retry } }),
    );

    expect(screen.getByTestId("lists-collections-error")).toHaveTextContent(
      "Could not load collections",
    );
    screen.getByTestId("lists-collections-retry").click();
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state when there are no lists at all", () => {
    renderWith(
      contextWith({
        rail: {
          status: "ready",
          counts: { ...COUNTS, all: 0 },
          refresh: vi.fn(),
          retry: vi.fn(),
        },
      }),
    );

    expect(screen.getByTestId("lists-collections-empty")).toHaveTextContent("No lists yet");
  });

  it("shows the empty state for shared lists when nobody shared a list", () => {
    renderWith(
      contextWith({
        shared: { status: "ready", groups: [], refresh: vi.fn(), retry: vi.fn() },
      }),
    );

    expect(screen.getByTestId("lists-shared-empty")).toBeVisible();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderWith(contextWith({}));

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
