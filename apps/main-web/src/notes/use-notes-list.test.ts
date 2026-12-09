// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listNotesPage } from "./list-notes-page.js";
import { useNotesList } from "./use-notes-list.js";
import type { NotesListRequest } from "./types.js";

vi.mock("./list-notes-page.js", () => ({ listNotesPage: vi.fn() }));

const request: NotesListRequest = {
  options: { scope: "personal", sort: "updated", direction: "desc" },
  familyId: undefined,
};

const page = (ids: string[], nextCursor: string | null, total = ids.length) => ({
  items: ids.map((id) => ({ id })),
  nextCursor,
  total,
});

describe("useNotesList", () => {
  beforeEach(() => {
    vi.mocked(listNotesPage).mockReset();
  });

  it("loads the first page and reports ready", async () => {
    vi.mocked(listNotesPage).mockResolvedValue(page(["a", "b"], "cursor-1", 3) as never);

    const { result } = renderHook(() => useNotesList(request));

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.items).toHaveLength(2);
    expect(result.current.total).toBe(3);
    expect(result.current.hasMore).toBe(true);
  });

  it("appends the next page on loadMore and stops at the last page", async () => {
    vi.mocked(listNotesPage)
      .mockResolvedValueOnce(page(["a"], "cursor-1", 2) as never)
      .mockResolvedValueOnce(page(["b"], null, 2) as never);
    const { result } = renderHook(() => useNotesList(request));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await act(async () => {
      await result.current.loadMore();
    });

    expect(result.current.items.map((item) => item.id)).toEqual(["a", "b"]);
    expect(result.current.hasMore).toBe(false);
  });

  it("keeps the loaded items when a next page fails", async () => {
    vi.mocked(listNotesPage)
      .mockResolvedValueOnce(page(["a"], "cursor-1", 2) as never)
      .mockRejectedValueOnce(new Error("offline"));
    const { result } = renderHook(() => useNotesList(request));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await act(async () => {
      await result.current.loadMore();
    });

    expect(result.current.items.map((item) => item.id)).toEqual(["a"]);
    expect(result.current.loadMoreFailed).toBe(true);
  });

  it("reports failed when the first page fails", async () => {
    vi.mocked(listNotesPage).mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useNotesList(request));

    await waitFor(() => expect(result.current.status).toBe("failed"));
  });

  it("refreshes quietly without clearing the loaded items", async () => {
    vi.mocked(listNotesPage)
      .mockResolvedValueOnce(page(["a"], null) as never)
      .mockRejectedValueOnce(new Error("offline"));
    const { result } = renderHook(() => useNotesList(request));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await act(async () => {
      await result.current.refreshQuietly();
    });

    expect(result.current.status).toBe("ready");
    expect(result.current.items.map((item) => item.id)).toEqual(["a"]);
  });

  it("returns an empty ready state without a request for the Trash view", () => {
    const { result } = renderHook(() => useNotesList(null));

    expect(result.current.status).toBe("ready");
    expect(result.current.items).toEqual([]);
    expect(listNotesPage).not.toHaveBeenCalled();
  });

  it("reloads when the request changes", async () => {
    vi.mocked(listNotesPage)
      .mockResolvedValueOnce(page(["a"], null) as never)
      .mockResolvedValueOnce(page(["z"], null) as never);
    const { result, rerender } = renderHook((current: NotesListRequest) => useNotesList(current), {
      initialProps: request,
    });
    await waitFor(() => expect(result.current.status).toBe("ready"));

    rerender({ ...request, options: { ...request.options, sort: "title", direction: "asc" } });

    await waitFor(() => expect(result.current.items.map((item) => item.id)).toEqual(["z"]));
  });
});
