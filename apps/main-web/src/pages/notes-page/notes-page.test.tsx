// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NotesOutletContext, SharedWithMeState } from "../../notes/types.js";
import { NotesPage } from "./notes-page.js";

vi.mock("../../media/use-media-query.js", () => ({ useMediaQuery: () => false }));
vi.mock("./components/notes-list-pane/notes-list-pane.js", () => ({
  NotesListPane: () => <div data-testid="personal-list-pane" />,
}));
vi.mock("./components/note-editor-pane/note-editor-pane.js", () => ({
  NoteEditorPane: () => <div data-testid="editor-pane" />,
}));
vi.mock("./components/todo-notes-list/todo-notes-list.js", () => ({
  TodoNotesList: () => <div data-testid="todo-list-pane" />,
}));

const shared = {
  status: "ready",
  groups: [
    {
      sharedByUserId: "user-anna",
      sharedByDisplayName: "Anna Kowalska",
      notes: [
        {
          id: "note-1",
          title: "Gift ideas",
          excerpt: "",
          color: null,
          accessType: "view",
          updatedAt: "2026-10-26T12:00:00Z",
        },
      ],
    },
  ],
  refresh: vi.fn(async () => undefined),
  retry: vi.fn(async () => undefined),
} as unknown as SharedWithMeState;

const renderAt = (path: string) => {
  const context = {
    rail: {
      owners: {},
      tags: { status: "ready", tags: [] },
      refreshOwner: vi.fn(),
      refreshTags: vi.fn(),
    },
    families: [],
    shared,
    openNewFolder: vi.fn(),
  } as unknown as NotesOutletContext;
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/notes" element={<Outlet context={context} />}>
          <Route path=":owner/:folder/:noteId?" element={<NotesPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
};

describe("NotesPage on desktop for a shared owner", () => {
  afterEach(cleanup);

  it("shows the sharer's shared notes in the middle pane, not the personal list", () => {
    renderAt("/notes/shared/user-anna/note-1");
    expect(screen.getByTestId("shared-notes-list")).toBeVisible();
    expect(screen.queryByTestId("personal-list-pane")).toBeNull();
    expect(screen.getByTestId("editor-pane")).toBeVisible();
  });

  it("does not query the personal list when only the sharer is selected", () => {
    renderAt("/notes/shared/user-anna");
    expect(screen.getByTestId("shared-notes-list")).toBeVisible();
    expect(screen.queryByTestId("personal-list-pane")).toBeNull();
  });
});

describe("NotesPage on desktop for the to-do owner", () => {
  afterEach(cleanup);

  it("shows the to-do list in the middle pane, not the personal list", () => {
    renderAt("/notes/todo/all");
    expect(screen.getByTestId("todo-list-pane")).toBeVisible();
    expect(screen.queryByTestId("personal-list-pane")).toBeNull();
    expect(screen.getByTestId("editor-pane")).toBeVisible();
  });

  it("keeps the to-do list when a to-do note is selected", () => {
    renderAt("/notes/todo/all/note-1");
    expect(screen.getByTestId("todo-list-pane")).toBeVisible();
    expect(screen.queryByTestId("personal-list-pane")).toBeNull();
  });
});
