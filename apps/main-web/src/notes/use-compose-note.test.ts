// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createNoteInFolder } from "./create-note-in-folder.js";
import { useComposeNote } from "./use-compose-note.js";

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router-dom")>()),
  useNavigate: () => navigateMock,
}));

vi.mock("./create-note-in-folder.js", () => ({
  createNoteInFolder: vi.fn(),
}));

describe("useComposeNote", () => {
  beforeEach(() => {
    navigateMock.mockReset();
    vi.mocked(createNoteInFolder).mockReset();
  });

  it("opens the new note in edit mode", async () => {
    vi.mocked(createNoteInFolder).mockResolvedValue("note-1");
    const { result } = renderHook(() => useComposeNote("personal", "folder-1"));

    await act(() => result.current.compose());

    expect(createNoteInFolder).toHaveBeenCalledWith("personal", "folder-1");
    expect(navigateMock).toHaveBeenCalledWith("/notes/personal/folder-1/note-1", {
      state: { openInEditMode: true },
    });
  });

  it("stays on the current page when the note cannot be created", async () => {
    vi.mocked(createNoteInFolder).mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useComposeNote("personal", "folder-1"));

    await act(() => result.current.compose());

    expect(result.current.status).toBe("failed");
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
