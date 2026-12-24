// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { NOTES_VIEW_PREFERENCE_KEY } from "../../../../notes/constants.js";
import { listFolderNotes } from "../../../../notes/list-folder-notes.js";
import { ToastProvider } from "../../../../toasts/toast-provider.js";
import type { NoteListItem, NotesOutletContext } from "../../../../notes/types.js";
import { MobileFolderList } from "./mobile-folder-list.js";

vi.mock("../../../../notes/list-folder-notes.js", () => ({ listFolderNotes: vi.fn() }));

const note = (overrides: Record<string, unknown>): NoteListItem =>
  ({
    id: "n-1",
    title: "Lasagne",
    excerpt: "Layer the sauce",
    pinned: false,
    shared: false,
    openTodoCount: 1,
    totalTodoCount: 3,
    tags: [],
    folderId: null,
    updatedAt: "2026-10-26T12:00:00Z",
    createdAt: "2026-10-26T12:00:00Z",
    ...overrides,
  }) as unknown as NoteListItem;

const context: NotesOutletContext = {
  rail: {
    owners: {
      personal: {
        status: "ready",
        folders: [],
        counts: { all: 0, pinned: 0, archived: 0, todo: 0 },
        trashCount: 0,
      },
    },
    tags: { status: "ready", tags: [] },
    refreshOwner: vi.fn(async () => undefined),
    refreshTags: vi.fn(async () => undefined),
  },
  families: [],
  shared: {
    status: "ready",
    groups: [],
    refresh: vi.fn(async () => undefined),
    retry: vi.fn(async () => undefined),
  },
  openNewFolder: vi.fn(),
};

const renderList = (folder = "all", outletContext: NotesOutletContext = context) =>
  render(
    <MemoryRouter initialEntries={[`/notes/personal/${folder}`]}>
      <ToastProvider placement="bottom-start">
        <Routes>
          <Route path="/notes" element={<Outlet context={outletContext} />}>
            <Route
              path={`personal/${folder}`}
              element={
                <MobileFolderList
                  selection={{ owner: "personal", folder, noteId: null, tags: [] }}
                />
              }
            />
          </Route>
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );

describe("MobileFolderList", () => {
  beforeEach(() => {
    vi.mocked(listFolderNotes).mockReset();
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the empty folder line when the folder has no notes", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [],
      nextCursor: null,
      total: 0,
    } as never);
    renderList();
    expect((await screen.findByTestId("folder-list-empty")).textContent).toContain(
      "No notes here yet",
    );
  });

  it("labels a family note with its family name instead of Personal", async () => {
    window.localStorage.setItem(NOTES_VIEW_PREFERENCE_KEY, JSON.stringify("list"));
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [note({ id: "n-1", ownerFamilyId: "family-1" })],
      nextCursor: null,
      total: 1,
    } as never);
    renderList("all", {
      ...context,
      families: [{ id: "family-1", name: "Home" }],
    } as NotesOutletContext);
    expect(await screen.findByTestId("note-label-n-1")).toHaveTextContent("Home");
  });

  it("lists pinned notes first with their checklist progress", async () => {
    window.localStorage.setItem(NOTES_VIEW_PREFERENCE_KEY, JSON.stringify("list"));
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [note({ id: "n-1", pinned: true }), note({ id: "n-2", title: "" })],
      nextCursor: null,
      total: 2,
    } as never);
    renderList();
    expect(await screen.findByTestId("note-progress-n-1")).toHaveTextContent("2 of 3 items done");
    const rows = screen.getAllByTestId(/^note-row-/);
    expect(rows[0]).toHaveAttribute("data-testid", "note-row-n-1");
    expect(rows[1]).toHaveTextContent("Untitled");
  });

  it("shows the failed state with a Retry action", async () => {
    vi.mocked(listFolderNotes).mockRejectedValue(new Error("down"));
    renderList();
    expect(await screen.findByTestId("folder-list-error")).toBeTruthy();
    expect(screen.getByTestId("folder-list-retry")).toBeTruthy();
  });

  it("renders the view toggle inside the folder list header", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [note({ id: "n-1" })],
      nextCursor: null,
      total: 1,
    } as never);
    renderList();
    const header = await screen.findByTestId("folder-list-header");
    expect(within(header).getByRole("group", { name: "View" })).toBeTruthy();
    expect(screen.getAllByRole("group", { name: "View" })).toHaveLength(1);
  });

  it("shows the recent notes as grid cards by default", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [note({ id: "n-1" })],
      nextCursor: null,
      total: 1,
    } as never);
    renderList();
    expect(await screen.findByTestId("note-grid-card-n-1")).toBeTruthy();
    expect(screen.queryByTestId("note-row-n-1")).toBeNull();
  });

  it("switches the recent notes to rows when the list view is chosen", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [note({ id: "n-1" })],
      nextCursor: null,
      total: 1,
    } as never);
    renderList();
    fireEvent.click(await screen.findByRole("button", { name: "List view" }));
    expect(await screen.findByTestId("note-row-n-1")).toBeTruthy();
    expect(screen.queryByTestId("note-grid-card-n-1")).toBeNull();
  });

  it("hides the view toggle in the trash", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [note({ id: "n-1" })],
      nextCursor: null,
      total: 1,
    } as never);
    renderList("trash");
    await screen.findByTestId("folder-list-header");
    expect(screen.queryByRole("group", { name: "View" })).toBeNull();
  });

  it("shows the filter button in the toolbar right after the sort control, not in the bottom bar", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [note({ id: "n-1" })],
      nextCursor: null,
      total: 1,
    } as never);
    renderList();
    const filters = await screen.findByTestId("list-filters");
    const toolbar = filters.parentElement as HTMLElement;
    expect(within(toolbar).getByTestId("notes-sort-trigger")).toBeTruthy();
    expect(
      within(screen.getByTestId("list-accessory-bar")).queryByTestId("list-filters"),
    ).toBeNull();
  });

  it("hides the filter button in the trash", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [note({ id: "n-1" })],
      nextCursor: null,
      total: 1,
    } as never);
    renderList("trash");
    await screen.findByTestId("folder-list-header");
    expect(screen.queryByTestId("list-filters")).toBeNull();
  });
});
