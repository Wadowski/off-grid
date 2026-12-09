// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { ApiError } from "@offgrid/api-client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadSharedNote } from "./load-shared-note.js";
import { useSharedNote } from "./use-shared-note.js";

vi.mock("./load-shared-note.js", () => ({ loadSharedNote: vi.fn() }));

const note = { id: "note-1", title: "Gift ideas", content: "Wooden spoon", access: "view" };

describe("useSharedNote", () => {
  beforeEach(() => {
    vi.mocked(loadSharedNote).mockReset();
  });

  it("loads the note and marks it ready", async () => {
    vi.mocked(loadSharedNote).mockResolvedValue(note as never);
    const { result } = renderHook(() => useSharedNote("note-1", vi.fn()));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.note).toEqual(note);
  });

  it("maps a not found answer to not shared and tells the list to refresh once", async () => {
    vi.mocked(loadSharedNote).mockRejectedValue(new ApiError(404, "not_found", "missing"));
    const onNotShared = vi.fn();
    const { result } = renderHook(() => useSharedNote("note-1", onNotShared));
    await waitFor(() => expect(result.current.status).toBe("notShared"));
    expect(onNotShared).toHaveBeenCalledTimes(1);
    expect(result.current.note).toBeNull();
  });

  it("marks the note failed on any other error", async () => {
    vi.mocked(loadSharedNote).mockRejectedValue(new Error("down"));
    const onNotShared = vi.fn();
    const { result } = renderHook(() => useSharedNote("note-1", onNotShared));
    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(onNotShared).not.toHaveBeenCalled();
  });

  it("loads the note again when retry is called", async () => {
    vi.mocked(loadSharedNote).mockRejectedValueOnce(new Error("down"));
    const { result } = renderHook(() => useSharedNote("note-1", vi.fn()));
    await waitFor(() => expect(result.current.status).toBe("failed"));
    vi.mocked(loadSharedNote).mockResolvedValueOnce(note as never);
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe("ready"));
  });

  it("loads the new note when the note id changes", async () => {
    vi.mocked(loadSharedNote).mockResolvedValueOnce(note as never);
    const { result, rerender } = renderHook(({ id }) => useSharedNote(id, vi.fn()), {
      initialProps: { id: "note-1" },
    });
    await waitFor(() => expect(result.current.status).toBe("ready"));
    vi.mocked(loadSharedNote).mockResolvedValueOnce({ ...note, id: "note-2" } as never);
    rerender({ id: "note-2" });
    await waitFor(() => expect(result.current.note?.id).toBe("note-2"));
    expect(loadSharedNote).toHaveBeenLastCalledWith("note-2");
  });
});
