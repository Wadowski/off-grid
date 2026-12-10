// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { clearSaveTimer } from "./clear-save-timer.js";
import type { NoteEditorStore } from "../types.js";

describe("clearSaveTimer", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("cancels a pending timer and forgets its id", () => {
    const callback = vi.fn();
    const store: NoteEditorStore = {
      data: { current: EMPTY_NOTE_EDITOR_DATA },
      timer: { current: window.setTimeout(callback, 100) },
      setData: vi.fn(),
    };
    clearSaveTimer(store);
    vi.advanceTimersByTime(200);
    expect(callback).not.toHaveBeenCalled();
    expect(store.timer.current).toBeNull();
  });

  it("does nothing when no timer is pending", () => {
    const store: NoteEditorStore = {
      data: { current: EMPTY_NOTE_EDITOR_DATA },
      timer: { current: null },
      setData: vi.fn(),
    };
    expect(() => clearSaveTimer(store)).not.toThrow();
  });
});
