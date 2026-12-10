// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { editNoteDraft } from "./edit-note-draft.js";
import type { NoteEditorStore } from "../types.js";

const storeWith = (current: typeof EMPTY_NOTE_EDITOR_DATA): NoteEditorStore => ({
  data: { current },
  timer: { current: null },
  setData: vi.fn(),
});

describe("editNoteDraft", () => {
  it("updates the draft and schedules a save", () => {
    const store = storeWith({ ...EMPTY_NOTE_EDITOR_DATA, draft: { title: "Gift", content: "a" } });
    const onEdited = vi.fn();
    editNoteDraft(store, { content: "ab" }, onEdited);
    expect(store.data.current.draft).toEqual({ title: "Gift", content: "ab" });
    expect(onEdited).toHaveBeenCalledTimes(1);
  });

  it("ignores edits to a note shared for viewing", () => {
    const store = storeWith({ ...EMPTY_NOTE_EDITOR_DATA, note: { access: "view" } as never });
    const onEdited = vi.fn();
    editNoteDraft(store, { title: "x" }, onEdited);
    expect(store.setData).not.toHaveBeenCalled();
    expect(onEdited).not.toHaveBeenCalled();
  });
});
