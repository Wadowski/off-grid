// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ListsListState, ListsOutletContext, ListSummary } from "../../../../lists/types.js";
import { useListsList } from "../../../../lists/use-lists-list.js";
import { ListsListPane } from "./lists-list-pane.js";

vi.mock("../../../../lists/use-lists-list.js", () => ({ useListsList: vi.fn() }));

const refreshRail = vi.fn();

const context = {
  rail: { status: "ready", counts: {}, refresh: refreshRail, retry: vi.fn() },
  families: [{ id: "f1", name: "Kowalski" }],
  shared: { status: "ready", groups: [] },
} as unknown as ListsOutletContext;

const item = (id: string, title: string, familyId: string | null = null): ListSummary =>
  ({
    id,
    ownerUserId: familyId === null ? "u1" : null,
    ownerFamilyId: familyId,
    title,
    mentions: [],
    listType: "general",
    archived: false,
    deletedAt: null,
    version: 1,
    createdAt: "2026-12-18T10:00:00.000Z",
    updatedAt: "2026-12-18T11:00:00.000Z",
    itemCount: 0,
    checkedCount: 0,
    sharedWithCount: 0,
  }) as unknown as ListSummary;

const state = (overrides: Partial<ListsListState> = {}): ListsListState => ({
  items: [],
  total: 0,
  status: "ready",
  hasMore: false,
  isLoadingMore: false,
  loadMoreFailed: false,
  refresh: vi.fn(async () => undefined),
  refreshQuietly: vi.fn(async () => undefined),
  loadMore: vi.fn(async () => undefined),
  ...overrides,
});

const renderPane = (listId: string | null = null) =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<Outlet context={context} />}>
          <Route index element={<ListsListPane selection={{ view: "all", listId }} />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("ListsListPane", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.mocked(useListsList).mockReset();
  });

  afterEach(cleanup);

  it("shows a loading skeleton while the lists load", () => {
    vi.mocked(useListsList).mockReturnValue(state({ status: "loading" }));

    renderPane();

    expect(screen.getByTestId("lists-list-skeleton")).toBeInTheDocument();
  });

  it("shows an error and loads again on Try again", () => {
    const refresh = vi.fn(async () => undefined);
    vi.mocked(useListsList).mockReturnValue(state({ status: "failed", refresh }));

    renderPane();
    fireEvent.click(screen.getByTestId("lists-list-retry"));

    expect(screen.getByTestId("lists-list-error")).toHaveTextContent("Could not load lists");
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state of a collection", () => {
    vi.mocked(useListsList).mockReturnValue(state());

    renderPane();

    expect(screen.getByTestId("lists-list-empty")).toHaveTextContent("No lists here yet");
  });

  it("shows a card per list with the owner label and marks the open list", () => {
    vi.mocked(useListsList).mockReturnValue(
      state({ items: [item("l1", "Books"), item("l2", "Chores", "f1")], total: 2 }),
    );

    renderPane("l2");

    const cards = screen.getAllByTestId("list-card");
    expect(cards).toHaveLength(2);
    expect(cards[1]).toHaveAttribute("aria-current", "true");
    expect(cards[1]).toHaveAttribute("href", "/lists/all/l2");
    expect(screen.getAllByTestId("list-card-label")[1]).toHaveTextContent("Kowalski");
    expect(screen.getByTestId("lists-list-count")).toHaveTextContent("2 lists");
  });

  it("filters by title after a pause, disables the sort and offers to clear the filter", async () => {
    vi.mocked(useListsList).mockReturnValue(state());
    renderPane();

    fireEvent.change(screen.getByLabelText("Filter lists"), { target: { value: " boo " } });

    await waitFor(() =>
      expect(vi.mocked(useListsList)).toHaveBeenLastCalledWith({ options: { q: "boo" } }),
    );
    expect(screen.getByRole("combobox", { name: "Sort" })).toBeDisabled();
    expect(screen.getByTestId("lists-list-empty")).toHaveTextContent("No lists match your filter");

    fireEvent.click(screen.getByTestId("lists-list-clear-filter"));

    expect(screen.getByLabelText("Filter lists")).toHaveValue("");
  });

  it("remembers the chosen sort in local storage", () => {
    vi.mocked(useListsList).mockReturnValue(state());
    renderPane();

    fireEvent.change(screen.getByRole("combobox", { name: "Sort" }), {
      target: { value: "title" },
    });

    expect(window.localStorage.getItem("offgrid.lists.listSortPreference")).toBe(
      JSON.stringify({ sort: "title" }),
    );
    expect(vi.mocked(useListsList)).toHaveBeenLastCalledWith({
      options: { sort: "title", direction: "asc" },
    });
  });

  it("loads the next page when asked", () => {
    const loadMore = vi.fn(async () => undefined);
    vi.mocked(useListsList).mockReturnValue(
      state({ items: [item("l1", "Books")], total: 60, hasMore: true, loadMore }),
    );

    renderPane();
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));

    expect(loadMore).toHaveBeenCalledTimes(1);
  });
});
