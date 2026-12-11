// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { listTrashNotes } from "./list-trash-notes.js";
import { useTrashNotes } from "./use-trash-notes.js";
import type { NoteListItem } from "./types.js";

vi.mock("./list-trash-notes.js", () => ({ listTrashNotes: vi.fn() }));
vi.mock("./subscribe-notes-changed.js", () => ({ subscribeNotesChanged: () => () => undefined }));

const trashed = (id: string, ownerFamilyId: string | null): NoteListItem =>
  ({ id, ownerFamilyId }) as NoteListItem;

describe("useTrashNotes", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows only the trashed notes of the owner shown", async () => {
    vi.mocked(listTrashNotes).mockResolvedValue({
      items: [trashed("a", null), trashed("b", "family-1")],
      nextCursor: null,
    } as never);

    const { result } = renderHook(() => useTrashNotes("family-1"));

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.items.map((item) => item.id)).toEqual(["b"]);
    expect(listTrashNotes).toHaveBeenCalledWith(null, "family-1");
    expect(result.current.hasMore).toBe(false);
  });

  it("appends the next page and keeps the cursor", async () => {
    vi.mocked(listTrashNotes)
      .mockResolvedValueOnce({ items: [trashed("a", null)], nextCursor: "next" } as never)
      .mockResolvedValueOnce({ items: [trashed("c", null)], nextCursor: null } as never);

    const { result } = renderHook(() => useTrashNotes("personal"));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.hasMore).toBe(true);

    await result.current.loadMore();

    await waitFor(() => expect(result.current.items.map((item) => item.id)).toEqual(["a", "c"]));
    expect(listTrashNotes).toHaveBeenLastCalledWith("next", undefined);
    expect(result.current.hasMore).toBe(false);
  });

  it("reports a failed first load", async () => {
    vi.mocked(listTrashNotes).mockRejectedValue(new Error("network"));

    const { result } = renderHook(() => useTrashNotes("personal"));

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.items).toEqual([]);
  });
});
