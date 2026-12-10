// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { keepNoteAsCopy } from "./keep-note-as-copy.js";

describe("keepNoteAsCopy", () => {
  it("creates the copy in the same owner and folder with the local text", async () => {
    const createNote = vi.fn().mockResolvedValue({ id: "copy-1" });
    const id = await keepNoteAsCopy(
      createNote as never,
      "family-1",
      "folder-7",
      { title: "Gift ideas", content: "Wooden spoon and a lamp" },
      "Copy of Gift ideas",
    );
    expect(id).toBe("copy-1");
    expect(createNote).toHaveBeenCalledWith(
      {
        scope: "family",
        folderId: "folder-7",
        title: "Copy of Gift ideas",
        content: "Wooden spoon and a lamp",
      },
      "family-1",
    );
  });

  it("creates a personal copy when the owner is personal", async () => {
    const createNote = vi.fn().mockResolvedValue({ id: "copy-2" });
    await keepNoteAsCopy(
      createNote as never,
      "personal",
      null,
      { title: "", content: "x" },
      "Copy",
    );
    expect(createNote).toHaveBeenCalledWith(
      { scope: "personal", folderId: null, title: "Copy", content: "x" },
      undefined,
    );
  });
});
