// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { reloadNoteEditor } from "./reload-note-editor.js";
import type { NoteEditorStore } from "../types.js";

describe("reloadNoteEditor", () => {
  it("marks the editor loading and commits the freshly fetched data", async () => {
    const fetched = { ...EMPTY_NOTE_EDITOR_DATA, loadStatus: "ready" as const };
    const fetchData = vi.fn().mockResolvedValue(fetched);
    const store: NoteEditorStore = {
      data: { current: { ...EMPTY_NOTE_EDITOR_DATA, conflict: true } },
      timer: { current: null },
      setData: vi.fn(),
    };
    reloadNoteEditor({ store, noteId: "note-1", familyId: "family-1", fetchData });
    expect(store.data.current.loadStatus).toBe("loading");
    await vi.waitFor(() => expect(store.data.current).toBe(fetched));
    expect(fetchData).toHaveBeenCalledWith("note-1", "family-1");
  });
});
