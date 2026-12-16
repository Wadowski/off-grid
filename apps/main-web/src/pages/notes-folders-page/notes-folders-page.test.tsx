// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import type { NotesFamily, NotesOutletContext, OwnerCollections } from "../../notes/types.js";
import { NotesFoldersPage } from "./notes-folders-page.js";

const folder = (id: string, name: string, noteCount: number) =>
  ({ id, name, noteCount, parentId: null, ownerUserId: "me", ownerFamilyId: null }) as never;

const READY: OwnerCollections = {
  status: "ready",
  folders: [folder("f-1", "Recipes", 1)],
  counts: { all: 4, pinned: 1, archived: 2, todo: 0 },
  trashCount: 3,
};

const renderPage = (
  overrides: Partial<NotesOutletContext["rail"]["owners"]["personal"]> = {},
  families: NotesFamily[] = [],
) => {
  const refreshOwner = vi.fn(async () => undefined);
  const openNewFolder = vi.fn();
  const personal = { ...READY, ...overrides };
  const context: NotesOutletContext = {
    rail: {
      owners: { personal },
      tags: { status: "ready", tags: [] },
      refreshOwner,
      refreshTags: vi.fn(async () => undefined),
    },
    families,
    shared: {
      status: "ready",
      groups: [],
      refresh: vi.fn(async () => undefined),
      retry: vi.fn(async () => undefined),
    },
    openNewFolder,
  };
  render(
    <MemoryRouter initialEntries={["/notes"]}>
      <Routes>
        <Route path="/notes" element={<Outlet context={context} />}>
          <Route index element={<NotesFoldersPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  return { refreshOwner, openNewFolder };
};

describe("NotesFoldersPage", () => {
  afterEach(() => {
    cleanup();
  });

  it("lists the personal folders with counts, the collection cards and the smart rows", () => {
    renderPage();
    expect(screen.getByTestId("folder-row-f-1").textContent).toContain("Recipes");
    expect(screen.getByTestId("collection-card-all").textContent).toContain("4");
    expect(screen.getByTestId("collection-card-pinned").textContent).toContain("1");
    expect(screen.getByTestId("folders-row-archived").textContent).toContain("2");
    expect(screen.getByTestId("folders-row-trash").textContent).toContain("3");
    expect(screen.getByTestId("folders-empty-shared")).toHaveTextContent(
      "Nothing shared with you yet",
    );
  });

  it("shows the to-do card with the open to-do count across the owners", () => {
    renderPage({ counts: { all: 4, pinned: 1, archived: 2, todo: 2 } });
    const todoCard = screen.getByTestId("collection-card-todo");
    expect(todoCard.textContent).toContain("To-do");
    expect(todoCard.textContent).toContain("2");
    expect(todoCard).toHaveAttribute("href", "/notes/todo/all");
  });

  it("opens the new folder dialog from the accessory bar", () => {
    const { openNewFolder } = renderPage();
    fireEvent.click(screen.getByTestId("folders-new-folder"));
    expect(openNewFolder).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state with a New folder action when the personal section has no folders", () => {
    const { openNewFolder } = renderPage({ folders: [] });
    const empty = screen.getByTestId("folders-empty-personal");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty).toHaveTextContent("No folders yet");
    fireEvent.click(screen.getByTestId("folders-empty-personal-action"));
    expect(openNewFolder).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state without an action in a family section with no folders", () => {
    renderPage({}, [{ id: "family-1", name: "Kowalski" }]);
    const empty = screen.getByTestId("folders-empty-family-1");
    expect(empty).toHaveTextContent("No folders yet");
    expect(within(empty).queryByRole("button")).toBeNull();
  });

  it("shows the rows and no empty state when the personal section has folders", () => {
    renderPage();
    expect(screen.queryByTestId("folders-empty-personal")).toBeNull();
    expect(screen.getByTestId("folder-row-f-1")).toBeTruthy();
  });

  it("shows a skeleton while the personal collections load", () => {
    renderPage({ status: "loading" });
    expect(screen.getByTestId("folders-skeleton")).toBeTruthy();
  });

  it("shows the error and retries the personal collections", () => {
    const { refreshOwner } = renderPage({ status: "failed" });
    const errorBox = screen.getByTestId("folders-error");
    expect(within(errorBox).getByText("Could not load notes")).toBeTruthy();
    fireEvent.click(screen.getByTestId("folders-retry"));
    expect(refreshOwner).toHaveBeenCalledWith("personal");
  });
});
