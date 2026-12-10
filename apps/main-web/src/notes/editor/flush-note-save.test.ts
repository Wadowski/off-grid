// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { flushNoteSave } from "./flush-note-save.js";
import type { NoteEditorStore } from "../types.js";

describe("flushNoteSave", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("cancels the pending debounce and saves now", () => {
    const updateNote = vi.fn();
    const store: NoteEditorStore = {
      data: { current: EMPTY_NOTE_EDITOR_DATA },
      timer: { current: window.setTimeout(() => undefined, 1000) },
      setData: vi.fn(),
    };
    flushNoteSave({
      store,
      noteId: "note-1",
      familyId: undefined,
      updateNote: updateNote as never,
      notifyChanged: vi.fn(),
    });
    expect(store.timer.current).toBeNull();
    expect(updateNote).not.toHaveBeenCalled();
  });
});
