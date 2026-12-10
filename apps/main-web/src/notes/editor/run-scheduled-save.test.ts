// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { runScheduledSave } from "./run-scheduled-save.js";
import type { NoteEditorStore } from "../types.js";

describe("runScheduledSave", () => {
  it("clears the timer id and starts the save", () => {
    const save = vi.fn(() => Promise.resolve());
    const store: NoteEditorStore = {
      data: { current: EMPTY_NOTE_EDITOR_DATA },
      timer: { current: 7 },
      setData: vi.fn(),
    };
    runScheduledSave(store, save);
    expect(store.timer.current).toBeNull();
    expect(save).toHaveBeenCalledTimes(1);
  });
});
