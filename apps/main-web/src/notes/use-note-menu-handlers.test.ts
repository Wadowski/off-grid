// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { archiveNote } from "./archive-note.js";
import { pinNote } from "./pin-note.js";
import { unpinNote } from "./unpin-note.js";
import { useNoteMenuHandlers } from "./use-note-menu-handlers.js";

vi.mock("./pin-note.js", () => ({ pinNote: vi.fn() }));
vi.mock("./unpin-note.js", () => ({ unpinNote: vi.fn() }));
vi.mock("./archive-note.js", () => ({ archiveNote: vi.fn() }));
vi.mock("./unarchive-note.js", () => ({ unarchiveNote: vi.fn() }));
vi.mock("../toasts/use-toast.js", () => ({
  useToast: () => ({ showToast: vi.fn(), dismissToast: vi.fn() }),
}));
vi.mock("./notify-notes-changed.js", () => ({ notifyNotesChanged: vi.fn() }));

const input = (overrides: Partial<Parameters<typeof useNoteMenuHandlers>[0]> = {}) => ({
  noteId: "note-1",
  owner: "family-1",
  pinned: false,
  archived: false,
  onDone: vi.fn(),
  ...overrides,
});

describe("useNoteMenuHandlers", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("offers pin and archive for an active note and pins it in the family scope", async () => {
    vi.mocked(pinNote).mockResolvedValue({} as never);
    vi.mocked(archiveNote).mockResolvedValue({} as never);
    const onDone = vi.fn();
    const { result } = renderHook(() => useNoteMenuHandlers(input({ onDone })));

    expect(result.current.unpin).toBeUndefined();
    await act(async () => {
      await result.current.pin?.();
    });

    expect(pinNote).toHaveBeenCalledWith("note-1", "family-1");
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("offers unpin and unarchive for a pinned and archived note", async () => {
    vi.mocked(unpinNote).mockResolvedValue({} as never);
    const { result } = renderHook(() =>
      useNoteMenuHandlers(input({ pinned: true, archived: true })),
    );

    expect(result.current.pin).toBeUndefined();
    expect(result.current.archive).toBeUndefined();
    await act(async () => {
      await result.current.unpin?.();
    });

    expect(unpinNote).toHaveBeenCalledWith("note-1", "family-1");
  });

  it("uses no family id for a personal note", async () => {
    vi.mocked(pinNote).mockResolvedValue({} as never);
    const { result } = renderHook(() => useNoteMenuHandlers(input({ owner: "personal" })));

    await act(async () => {
      await result.current.pin?.();
    });

    expect(pinNote).toHaveBeenCalledWith("note-1", undefined);
  });

  it("does not signal the lists again when the action fails", async () => {
    vi.mocked(pinNote).mockRejectedValueOnce(new Error("network"));
    const onDone = vi.fn();
    const { result } = renderHook(() => useNoteMenuHandlers(input({ onDone })));

    await act(async () => {
      await result.current.pin?.();
    });

    expect(onDone).not.toHaveBeenCalled();
  });
});
