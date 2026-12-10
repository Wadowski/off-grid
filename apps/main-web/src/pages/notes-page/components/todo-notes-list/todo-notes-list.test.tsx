// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTodoNotes } from "../../../../notes/use-todo-notes.js";
import { useToggleTodoItem } from "../../../../notes/use-toggle-todo-item.js";
import type { NoteListItem, NotesOutletContext, TodoNotesState } from "../../../../notes/types.js";
import { TodoNotesList } from "./todo-notes-list.js";

vi.mock("../../../../notes/use-todo-notes.js", () => ({ useTodoNotes: vi.fn() }));
vi.mock("../../../../notes/use-toggle-todo-item.js", () => ({ useToggleTodoItem: vi.fn() }));

const note = (id: string, title: string): NoteListItem =>
  ({
    id,
    title,
    excerpt: "",
    tags: [],
    shared: false,
    pinned: false,
    ownerFamilyId: null,
    updatedAt: "2026-10-26T12:00:00Z",
    openTodoCount: 1,
    totalTodoCount: 2,
    openTodoItems: [{ index: 1, text: "Charger" }],
  }) as unknown as NoteListItem;

const todoState = (overrides: Partial<TodoNotesState> = {}): TodoNotesState => ({
  status: "ready",
  items: [note("note-1", "Packing")],
  total: 1,
  hasMore: false,
  isLoadingMore: false,
  loadMoreFailed: false,
  refresh: vi.fn(async () => undefined),
  refreshQuietly: vi.fn(async () => undefined),
  loadMore: vi.fn(async () => undefined),
  ...overrides,
});

const renderList = (phone = false) => {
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
  render(
    <MemoryRouter initialEntries={["/notes/todo/all"]}>
      <Routes>
        <Route path="/notes" element={<Outlet context={context} />}>
          <Route path="todo/all" element={<TodoNotesList phone={phone} />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
};

const toggle = { isPending: vi.fn(() => false), tick: vi.fn(async () => "ticked" as const) };

describe("TodoNotesList", () => {
  beforeEach(() => {
    vi.mocked(useToggleTodoItem).mockReturnValue(toggle as never);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows the heading, the note count and one card per note", () => {
    vi.mocked(useTodoNotes).mockReturnValue(
      todoState({ items: [note("note-1", "Packing"), note("note-2", "Trip")], total: 2 }),
    );
    renderList();
    const list = screen.getByTestId("todo-notes-list");
    expect(within(list).getByText("To-do")).toBeVisible();
    expect(within(list).getByText("2 notes")).toBeVisible();
    expect(within(list).getAllByTestId("todo-note-card")).toHaveLength(2);
  });

  it("links each card to the note in the to-do owner", () => {
    vi.mocked(useTodoNotes).mockReturnValue(todoState());
    renderList();
    expect(screen.getByTestId("todo-note-title")).toHaveAttribute("href", "/notes/todo/all/note-1");
  });

  it("ticks an open item through the toggle hook", () => {
    vi.mocked(useTodoNotes).mockReturnValue(todoState());
    renderList();
    fireEvent.click(screen.getByRole("checkbox", { name: 'Mark "Charger" as done' }));
    expect(toggle.tick).toHaveBeenCalledWith(expect.objectContaining({ id: "note-1" }), 1);
  });

  it("shows the empty to-do state when no note has open items", () => {
    vi.mocked(useTodoNotes).mockReturnValue(todoState({ items: [], total: 0 }));
    renderList();
    expect(screen.getByTestId("notes-list-empty")).toHaveTextContent("Nothing to do");
    expect(screen.queryByTestId("todo-note-card")).toBeNull();
  });

  it("shows the error with a retry that reloads the list", () => {
    const refresh = vi.fn(async () => undefined);
    vi.mocked(useTodoNotes).mockReturnValue(todoState({ status: "failed", items: [], refresh }));
    renderList();
    expect(screen.getByTestId("todo-notes-error")).toHaveTextContent(
      "The to-do list could not be loaded.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("hides the list body while loading", () => {
    vi.mocked(useTodoNotes).mockReturnValue(todoState({ status: "loading", items: [], total: 0 }));
    renderList();
    expect(screen.queryByTestId("todo-note-card")).toBeNull();
    expect(screen.queryByTestId("notes-list-empty")).toBeNull();
  });

  it("offers load more when another page exists", () => {
    const loadMore = vi.fn(async () => undefined);
    vi.mocked(useTodoNotes).mockReturnValue(todoState({ hasMore: true, loadMore }));
    renderList();
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(loadMore).toHaveBeenCalledTimes(1);
  });
});
