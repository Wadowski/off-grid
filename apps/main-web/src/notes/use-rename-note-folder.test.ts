// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { ApiError } from "@offgrid/api-client";
import { describe, expect, it, vi } from "vitest";
import { renameNoteFolder } from "./rename-note-folder.js";
import { useRenameNoteFolder } from "./use-rename-note-folder.js";

vi.mock("./rename-note-folder.js", () => ({ renameNoteFolder: vi.fn() }));
vi.mock("./notify-notes-changed.js", () => ({ notifyNotesChanged: vi.fn() }));
vi.mock("../toasts/use-toast.js", () => ({
  useToast: () => ({ showToast: showToastMock, dismissToast: vi.fn() }),
}));

const showToastMock = vi.fn();

describe("useRenameNoteFolder", () => {
  it("renames the folder in the family scope, tells the lists and shows the success toast", async () => {
    vi.mocked(renameNoteFolder).mockResolvedValue({} as never);
    const onRenamed = vi.fn();
    const { result } = renderHook(() => useRenameNoteFolder("family-1", onRenamed));

    let renamed = false;
    await act(async () => {
      renamed = await result.current.rename("folder-1", "Cooking");
    });

    expect(renamed).toBe(true);
    expect(renameNoteFolder).toHaveBeenCalledWith("folder-1", "Cooking", "family-1");
    expect(onRenamed).toHaveBeenCalledTimes(1);
    expect(showToastMock).toHaveBeenCalledWith({ tone: "success", textId: "notes.folder.renamed" });
  });

  it("shows the name-taken message when a sibling has the name", async () => {
    vi.mocked(renameNoteFolder).mockRejectedValueOnce(new ApiError(409, "conflict", "taken"));
    const { result } = renderHook(() => useRenameNoteFolder("personal", vi.fn()));

    await act(async () => {
      await result.current.rename("folder-1", "Cooking");
    });

    expect(result.current.status).toBe("failed");
    expect(result.current.errorTextId).toBe("files.errors.nameTaken");
  });

  it("shows the generic failure for other errors", async () => {
    vi.mocked(renameNoteFolder).mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(() => useRenameNoteFolder("personal", vi.fn()));

    await act(async () => {
      await result.current.rename("folder-1", "Cooking");
    });

    expect(result.current.errorTextId).toBe("files.errors.failed");
  });
});
