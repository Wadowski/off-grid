// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createNoteFolder } from "./create-note-folder.js";
import { subscribeNotesChanged } from "./subscribe-notes-changed.js";
import { useCreateNoteFolder } from "./use-create-note-folder.js";

vi.mock("./create-note-folder.js", () => ({ createNoteFolder: vi.fn() }));
vi.mock("../toasts/use-toast.js", () => ({
  useToast: () => ({ showToast: showToastMock, dismissToast: vi.fn() }),
}));

const showToastMock = vi.fn();

describe("useCreateNoteFolder", () => {
  beforeEach(() => {
    vi.mocked(createNoteFolder).mockReset();
    showToastMock.mockReset();
  });

  it("creates the folder in the owner scope, reports the rail should refresh and shows the success toast", async () => {
    vi.mocked(createNoteFolder).mockResolvedValue({} as never);
    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateNoteFolder("family-1", null, onCreated));
    let created = false;
    await act(async () => {
      created = await result.current.create("Travel");
    });
    expect(created).toBe(true);
    expect(createNoteFolder).toHaveBeenCalledWith(
      { scope: "family", familyId: "family-1" },
      "Travel",
      null,
    );
    expect(onCreated).toHaveBeenCalledOnce();
    expect(showToastMock).toHaveBeenCalledWith({ tone: "success", textId: "notes.folder.created" });
    expect(result.current.status).toBe("idle");
  });

  it("tells the notes views that notes changed after the folder is created", async () => {
    vi.mocked(createNoteFolder).mockResolvedValue({} as never);
    const listener = vi.fn();
    const unsubscribe = subscribeNotesChanged(listener);
    const { result } = renderHook(() => useCreateNoteFolder("personal", null, vi.fn()));
    await act(async () => {
      await result.current.create("Travel");
    });
    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
  });

  it("reports a failed status and the failure text when the request fails", async () => {
    vi.mocked(createNoteFolder).mockRejectedValue(new Error("down"));
    const onCreated = vi.fn();
    const { result } = renderHook(() => useCreateNoteFolder("personal", null, onCreated));
    await act(async () => {
      await result.current.create("Travel");
    });
    expect(result.current.status).toBe("failed");
    expect(result.current.errorTextId).toBe("files.errors.failed");
    expect(onCreated).not.toHaveBeenCalled();
  });
});
