// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ListsListState, ListsOutletContext, ListSummary } from "../../../../lists/types.js";
import { useListsList } from "../../../../lists/use-lists-list.js";
import { useRestoreList } from "../../../../lists/use-restore-list.js";
import { ListsTrashList } from "./lists-trash-list.js";

vi.mock("../../../../lists/use-lists-list.js", () => ({ useListsList: vi.fn() }));
vi.mock("../../../../lists/use-restore-list.js", () => ({ useRestoreList: vi.fn() }));

const context = {
  rail: { status: "ready", counts: {}, refresh: vi.fn(), retry: vi.fn() },
  families: [],
  shared: { status: "ready", groups: [] },
} as unknown as ListsOutletContext;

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

const trashed = (id: string, title: string): ListSummary =>
  ({
    id,
    title,
    deletedAt: "2026-12-18T10:00:00.000Z",
    updatedAt: "2026-12-18T10:00:00.000Z",
  }) as unknown as ListSummary;

const renderTrash = () =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<Outlet context={context} />}>
          <Route index element={<ListsTrashList />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("ListsTrashList", () => {
  beforeEach(() => {
    vi.mocked(useListsList).mockReset();
    vi.mocked(useRestoreList).mockReturnValue({ status: "idle", restore: vi.fn() });
  });

  afterEach(cleanup);

  it("asks only for the trashed lists", () => {
    vi.mocked(useListsList).mockReturnValue(state());

    renderTrash();

    expect(vi.mocked(useListsList)).toHaveBeenCalledWith({
      options: { trashed: "true", sort: "updated", direction: "desc" },
    });
  });

  it("shows the empty state of the trash", () => {
    vi.mocked(useListsList).mockReturnValue(state());

    renderTrash();

    expect(screen.getByTestId("lists-list-empty")).toHaveTextContent("Trash is empty");
  });

  it("shows loading and error states", () => {
    vi.mocked(useListsList).mockReturnValue(state({ status: "loading" }));
    const { unmount } = renderTrash();
    expect(screen.getByTestId("lists-list-skeleton")).toBeInTheDocument();
    unmount();

    vi.mocked(useListsList).mockReturnValue(state({ status: "failed" }));
    renderTrash();
    expect(screen.getByTestId("lists-list-error")).toBeInTheDocument();
  });

  it("restores a trashed list from its row and offers no permanent delete", () => {
    const restore = vi.fn();
    vi.mocked(useRestoreList).mockReturnValue({ status: "idle", restore });
    vi.mocked(useListsList).mockReturnValue(state({ items: [trashed("l1", "Books")], total: 1 }));

    renderTrash();
    fireEvent.click(screen.getByTestId("trash-list-restore"));

    expect(screen.getByTestId("trash-list-row")).toHaveTextContent("Books");
    expect(restore).toHaveBeenCalledWith("l1");
    expect(screen.queryByTestId("trash-list-purge")).toBeNull();
  });
});
