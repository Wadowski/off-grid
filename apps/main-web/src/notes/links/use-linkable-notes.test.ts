// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../api/web-api-client.js";
import type { NoteListItem, NotesListPage } from "../types.js";
import { useLinkableNotes } from "./use-linkable-notes.js";

vi.mock("../../session/use-session.js", () => ({
  useSession: () => ({ status: "signedIn", user: { id: "me" } }),
}));

const note = (id: string) =>
  ({ id, title: `Note ${id}`, ownerUserId: "me", ownerFamilyId: null }) as unknown as NoteListItem;
const page = (ids: string[], nextCursor: string | null = null): NotesListPage =>
  ({ items: ids.map(note), nextCursor }) as unknown as NotesListPage;

describe("useLinkableNotes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads the first page of active notes sorted by last update", async () => {
    const list = vi.spyOn(webNotesClient, "listNotes").mockResolvedValue(page(["a", "b"]));

    const { result } = renderHook(() => useLinkableNotes("", undefined));

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.items.map((item) => item.id)).toEqual(["a", "b"]);
    expect(result.current.hasMore).toBe(false);
    expect(list).toHaveBeenCalledWith({ archived: "false", sort: "updated", limit: 25 }, undefined);
  });

  it("searches the notes of the family when a family id is given", async () => {
    const list = vi.spyOn(webNotesClient, "listNotes").mockResolvedValue(page(["a"]));

    const { result } = renderHook(() => useLinkableNotes("", "family-1"));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    expect(list).toHaveBeenCalledWith(expect.anything(), "family-1");
  });

  it("sends the trimmed search text once the typing settles", async () => {
    const list = vi
      .spyOn(webNotesClient, "listNotes")
      .mockResolvedValueOnce(page(["a"]))
      .mockResolvedValue(page(["b"]));

    const { result, rerender } = renderHook(
      ({ searchText }: { searchText: string }) => useLinkableNotes(searchText, undefined),
      { initialProps: { searchText: "" } },
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));

    rerender({ searchText: "  plan " });

    await waitFor(() => expect(result.current.items.map((item) => item.id)).toEqual(["b"]));
    expect(list).toHaveBeenLastCalledWith(
      { archived: "false", sort: "updated", limit: 25, q: "plan" },
      undefined,
    );
  });

  it("reports a failed load and retries it", async () => {
    const list = vi
      .spyOn(webNotesClient, "listNotes")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(page(["a"]));

    const { result } = renderHook(() => useLinkableNotes("", undefined));
    await waitFor(() => expect(result.current.status).toBe("failed"));

    await act(() => result.current.retry());

    expect(result.current.status).toBe("ready");
    expect(list).toHaveBeenCalledTimes(2);
  });

  it("appends the next page for the cursor and stops when there is none", async () => {
    const list = vi
      .spyOn(webNotesClient, "listNotes")
      .mockResolvedValueOnce(page(["a"], "cursor-1"))
      .mockResolvedValueOnce(page(["b"]));

    const { result } = renderHook(() => useLinkableNotes("", undefined));
    await waitFor(() => expect(result.current.hasMore).toBe(true));

    await act(() => result.current.loadMore());

    expect(result.current.items.map((item) => item.id)).toEqual(["a", "b"]);
    expect(result.current.hasMore).toBe(false);
    expect(list).toHaveBeenLastCalledWith(
      { archived: "false", sort: "updated", limit: 25, cursor: "cursor-1" },
      undefined,
    );
  });

  it("keeps the loaded notes and flags the failure when the next page fails", async () => {
    vi.spyOn(webNotesClient, "listNotes")
      .mockResolvedValueOnce(page(["a"], "cursor-1"))
      .mockRejectedValueOnce(new Error("offline"));

    const { result } = renderHook(() => useLinkableNotes("", undefined));
    await waitFor(() => expect(result.current.hasMore).toBe(true));

    await act(() => result.current.loadMore());

    expect(result.current.status).toBe("ready");
    expect(result.current.items.map((item) => item.id)).toEqual(["a"]);
    expect(result.current.isLoadingMore).toBe(false);
    expect(result.current.loadMoreFailed).toBe(true);
    expect(result.current.hasMore).toBe(true);
  });
});
