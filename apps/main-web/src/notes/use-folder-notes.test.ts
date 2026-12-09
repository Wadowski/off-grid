// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listFolderNotes } from "./list-folder-notes.js";
import { useFolderNotes } from "./use-folder-notes.js";
import type { FolderNotesRequest } from "./types.js";

vi.mock("./list-folder-notes.js", () => ({ listFolderNotes: vi.fn() }));

const REQUEST: FolderNotesRequest = {
  owner: "personal",
  folder: "all",
  query: { search: "", sort: "updated", direction: "desc", tags: [], openTodosOnly: false },
};

const page = (ids: string[], nextCursor: string | null) => ({
  items: ids.map((id) => ({ id })),
  nextCursor,
  total: 5,
});

describe("useFolderNotes", () => {
  beforeEach(() => {
    vi.mocked(listFolderNotes).mockReset();
  });

  it("loads the first page and reports ready", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue(page(["a", "b"], "c1") as never);
    const { result } = renderHook(() => useFolderNotes(REQUEST));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.items.map((item) => item.id)).toEqual(["a", "b"]);
    expect(result.current.total).toBe(5);
    expect(result.current.hasMore).toBe(true);
  });

  it("reports failed and retries successfully", async () => {
    vi.mocked(listFolderNotes).mockRejectedValueOnce(new Error("down"));
    vi.mocked(listFolderNotes).mockResolvedValueOnce(page(["a"], null) as never);
    const { result } = renderHook(() => useFolderNotes(REQUEST));
    await waitFor(() => expect(result.current.status).toBe("failed"));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.items).toHaveLength(1);
  });

  it("appends the next page on load more", async () => {
    vi.mocked(listFolderNotes)
      .mockResolvedValueOnce(page(["a"], "c1") as never)
      .mockResolvedValueOnce(page(["b"], null) as never);
    const { result } = renderHook(() => useFolderNotes(REQUEST));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    expect(listFolderNotes).toHaveBeenLastCalledWith(REQUEST, "c1");
    expect(result.current.hasMore).toBe(false);
  });

  it("starts again from the first page when the request changes", async () => {
    vi.mocked(listFolderNotes).mockResolvedValue(page(["a"], null) as never);
    const { result, rerender } = renderHook(
      ({ request }: { request: FolderNotesRequest }) => useFolderNotes(request),
      { initialProps: { request: REQUEST } },
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));
    rerender({ request: { ...REQUEST, folder: "pinned" } });
    expect(listFolderNotes).toHaveBeenLastCalledWith({ ...REQUEST, folder: "pinned" }, null);
  });
});
