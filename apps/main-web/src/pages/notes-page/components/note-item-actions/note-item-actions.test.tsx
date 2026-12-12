// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../../../toasts/toast-provider.js";
import type { NotesOutletContext } from "../../../../notes/types.js";
import { NoteItemActions } from "./note-item-actions.js";
import type { NoteItemActionsTarget } from "./types.js";

vi.mock("../note-set-time-dialog/note-set-time-dialog.js", () => ({
  NoteSetTimeDialog: ({ noteTitle }: { readonly noteTitle: string }) => (
    <div data-testid="note-set-time-dialog">{noteTitle}</div>
  ),
}));

const NOTE: NoteItemActionsTarget = {
  id: "note-1",
  title: "Trip plan",
  folderId: null,
  pinned: false,
  archived: false,
  todo: false,
  todoDueOn: null,
  deletedAt: null,
  access: "manage",
} as NoteItemActionsTarget;

const context = {
  rail: {
    owners: {},
    tags: { status: "ready", tags: [] },
    refreshOwner: vi.fn(),
    refreshTags: vi.fn(),
  },
  families: [],
  shared: { status: "ready", groups: [], refresh: vi.fn(), retry: vi.fn() },
  openNewFolder: vi.fn(),
} as unknown as NotesOutletContext;

const renderActions = (overrides: { includeSetTime?: boolean; onFlush?: () => void } = {}) =>
  render(
    <MemoryRouter initialEntries={["/notes/personal/all"]}>
      <ToastProvider placement="bottom-start">
        <Routes>
          <Route path="/notes" element={<Outlet context={context} />}>
            <Route
              path="personal/all"
              element={
                <NoteItemActions
                  note={NOTE}
                  owner="personal"
                  folder="all"
                  isOpen={false}
                  includeTodo={false}
                  includeSetTime={overrides.includeSetTime}
                  triggerTestId="note-actions-trigger"
                  onFlush={overrides.onFlush}
                />
              }
            />
          </Route>
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );

describe("NoteItemActions set a time", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
  });

  afterEach(() => {
    cleanup();
  });

  it("offers Set a time in the menu and opens the dialog when it is chosen", () => {
    const onFlush = vi.fn();
    renderActions({ includeSetTime: true, onFlush });

    fireEvent.click(screen.getByTestId("note-actions-trigger"));
    fireEvent.click(screen.getByTestId("note-action-set-time"));

    expect(onFlush).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("note-set-time-dialog")).toHaveTextContent("Trip plan");
  });

  it("leaves Set a time out of the menu when the list row does not ask for it", () => {
    renderActions();

    fireEvent.click(screen.getByTestId("note-actions-trigger"));

    expect(screen.queryByTestId("note-action-set-time")).not.toBeInTheDocument();
    expect(screen.queryByTestId("note-set-time-dialog")).not.toBeInTheDocument();
  });
});
