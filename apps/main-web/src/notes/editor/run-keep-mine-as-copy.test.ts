// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { runKeepMineAsCopy } from "./run-keep-mine-as-copy.js";
import type { NoteEditorStore } from "../types.js";

describe("runKeepMineAsCopy", () => {
  it("creates the copy, announces the change and reloads the original", async () => {
    const createNote = vi.fn().mockResolvedValue({ id: "copy-1" });
    const notifyChanged = vi.fn();
    const reload = vi.fn();
    const store: NoteEditorStore = {
      data: {
        current: {
          ...EMPTY_NOTE_EDITOR_DATA,
          note: { folderId: null } as never,
          draft: { title: "Gift ideas", content: "Local" },
        },
      },
      timer: { current: null },
      setData: vi.fn(),
    };
    const id = await runKeepMineAsCopy({
      store,
      owner: "personal",
      copyTitle: "Copy of Gift ideas",
      createNote: createNote as never,
      notifyChanged,
      reload,
    });
    expect(id).toBe("copy-1");
    expect(notifyChanged).toHaveBeenCalled();
    expect(reload).toHaveBeenCalled();
  });

  it("returns null without a loaded note", async () => {
    const createNote = vi.fn();
    const store: NoteEditorStore = {
      data: { current: EMPTY_NOTE_EDITOR_DATA },
      timer: { current: null },
      setData: vi.fn(),
    };
    const id = await runKeepMineAsCopy({
      store,
      owner: "personal",
      copyTitle: "x",
      createNote: createNote as never,
      notifyChanged: vi.fn(),
      reload: vi.fn(),
    });
    expect(id).toBeNull();
    expect(createNote).not.toHaveBeenCalled();
  });
});
