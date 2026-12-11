// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { notifyNotesChanged } from "./notify-notes-changed.js";
import { useNoteAction } from "./use-note-action.js";

const showToast = vi.fn();

vi.mock("../toasts/use-toast.js", () => ({
  useToast: () => ({ showToast, dismissToast: vi.fn() }),
}));
vi.mock("./notify-notes-changed.js", () => ({ notifyNotesChanged: vi.fn() }));

describe("useNoteAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("runs the action, tells the lists and shows the success toast", async () => {
    const { result } = renderHook(() => useNoteAction());
    const action = vi.fn().mockResolvedValue("note-1");

    let value: string | null = null;
    await act(async () => {
      value = await result.current.run({ action, successTextId: "notes.actions.pinned" });
    });

    expect(value).toBe("note-1");
    expect(result.current.status).toBe("idle");
    expect(notifyNotesChanged).toHaveBeenCalledTimes(1);
    expect(showToast).toHaveBeenCalledWith({ tone: "success", textId: "notes.actions.pinned" });
  });

  it("skips the success toast when no success text is given", async () => {
    const { result } = renderHook(() => useNoteAction());

    await act(async () => {
      await result.current.run({ action: async () => undefined });
    });

    expect(showToast).not.toHaveBeenCalled();
    expect(notifyNotesChanged).toHaveBeenCalledTimes(1);
  });

  it("shows an error toast and leaves the lists alone when the action fails", async () => {
    const { result } = renderHook(() => useNoteAction());

    let value: string | null = "unset";
    await act(async () => {
      value = await result.current.run({
        action: () => Promise.reject(new Error("network")),
        successTextId: "notes.actions.trashed",
      });
    });

    expect(value).toBeNull();
    expect(result.current.status).toBe("failed");
    expect(notifyNotesChanged).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith({ tone: "error", textId: "notes.actions.failed" });
  });
});
