// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadTodoFirstPages } from "./load-todo-first-pages.js";
import { loadTodoNextPages } from "./load-todo-next-pages.js";
import { useTodoNotes } from "./use-todo-notes.js";
import type { NoteListItem, TodoSourceState } from "./types.js";

vi.mock("./load-todo-first-pages.js", () => ({ loadTodoFirstPages: vi.fn() }));
vi.mock("./load-todo-next-pages.js", () => ({ loadTodoNextPages: vi.fn() }));
vi.mock("./use-notes-changed.js", () => ({ useNotesChanged: vi.fn() }));

const note = (id: string, updatedAt: string): NoteListItem =>
  ({ id, updatedAt }) as unknown as NoteListItem;

const source = (
  owner: string,
  items: NoteListItem[],
  nextCursor: string | null,
): TodoSourceState => ({
  owner,
  items,
  total: items.length,
  nextCursor,
});

describe("useTodoNotes", () => {
  beforeEach(() => {
    vi.mocked(loadTodoFirstPages).mockReset();
    vi.mocked(loadTodoNextPages).mockReset();
  });

  it("loads the first page of every owner and merges the notes newest first", async () => {
    vi.mocked(loadTodoFirstPages).mockResolvedValue([
      source("personal", [note("a", "2026-01-01T00:00:00.000Z")], null),
      source("family", [note("b", "2026-02-01T00:00:00.000Z")], null),
    ]);

    const { result } = renderHook(() => useTodoNotes(["personal", "family"]));

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(loadTodoFirstPages).toHaveBeenCalledWith(["personal", "family"]);
    expect(result.current.items.map((item) => item.id)).toEqual(["b", "a"]);
    expect(result.current.total).toBe(2);
    expect(result.current.hasMore).toBe(false);
  });

  it("reports failed when a first page cannot be loaded", async () => {
    vi.mocked(loadTodoFirstPages).mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useTodoNotes(["personal"]));

    await waitFor(() => expect(result.current.status).toBe("failed"));
  });

  it("loads the next page of the sources that still have one", async () => {
    const first = source("personal", [note("a", "2026-01-01T00:00:00.000Z")], "cursor-1");
    const second = {
      ...first,
      items: [note("a", "2026-01-01T00:00:00.000Z"), note("c", "2025-01-01T00:00:00.000Z")],
      nextCursor: null,
    };
    vi.mocked(loadTodoFirstPages).mockResolvedValue([first]);
    vi.mocked(loadTodoNextPages).mockResolvedValue([second]);

    const { result } = renderHook(() => useTodoNotes(["personal"]));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.hasMore).toBe(true);

    await act(async () => {
      await result.current.loadMore();
    });

    expect(loadTodoNextPages).toHaveBeenCalledWith([first]);
    expect(result.current.items.map((item) => item.id)).toEqual(["a", "c"]);
    expect(result.current.hasMore).toBe(false);
  });
});
