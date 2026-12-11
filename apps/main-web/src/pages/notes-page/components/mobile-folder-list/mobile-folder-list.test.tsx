// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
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

const renderList = () =>
  render(
    <MemoryRouter initialEntries={["/notes/personal/all"]}>
      <ToastProvider placement="bottom-start">
        <Routes>
          <Route path="/notes" element={<Outlet context={context} />}>
            <Route
              path="personal/all"
              element={
                <MobileFolderList
                  selection={{ owner: "personal", folder: "all", noteId: null, tags: [] }}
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

  it("shows the pinned section and recent notes with a progress pill for to-dos", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue({
      items: [note({ id: "n-1", pinned: true }), note({ id: "n-2", title: "" })],
      nextCursor: null,
      total: 2,
    } as never);
    renderList();
    expect(await screen.findByTestId("pinned-section")).toBeTruthy();
    expect(screen.getByTestId("checklist-progress-pill").textContent).toContain(
      "2 of 3 items done",
    );
    expect(screen.getByTestId("recent-notes-section").textContent).toContain("Untitled note");
  });

  it("shows the failed state with a Retry action", async () => {
    vi.mocked(listFolderNotes).mockRejectedValue(new Error("down"));
    renderList();
    expect(await screen.findByTestId("folder-list-error")).toBeTruthy();
    expect(screen.getByTestId("folder-list-retry")).toBeTruthy();
  });
});
