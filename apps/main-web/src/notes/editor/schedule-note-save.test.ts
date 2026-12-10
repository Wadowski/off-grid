// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { scheduleNoteSave } from "./schedule-note-save.js";
import type { NoteEditorStore } from "../types.js";

describe("scheduleNoteSave", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const newStore = (): NoteEditorStore => ({
    data: { current: EMPTY_NOTE_EDITOR_DATA },
    timer: { current: null },
    setData: vi.fn(),
  });

  it("starts the save after the delay", () => {
    const save = vi.fn(() => Promise.resolve());
    const store = newStore();
    scheduleNoteSave(store, save, 1000);
    vi.advanceTimersByTime(999);
    expect(save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("restarts the delay when another edit schedules a save", () => {
    const save = vi.fn(() => Promise.resolve());
    const store = newStore();
    scheduleNoteSave(store, save, 1000);
    vi.advanceTimersByTime(800);
    scheduleNoteSave(store, save, 1000);
    vi.advanceTimersByTime(800);
    expect(save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(save).toHaveBeenCalledTimes(1);
  });
});
