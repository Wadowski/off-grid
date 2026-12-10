// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { commitEditorData } from "./commit-editor-data.js";
import type { NoteEditorStore } from "../types.js";

describe("commitEditorData", () => {
  it("stores the next data in the ref and hands it to React", () => {
    const store: NoteEditorStore = {
      data: { current: EMPTY_NOTE_EDITOR_DATA },
      timer: { current: null },
      setData: vi.fn(),
    };
    const next = { ...EMPTY_NOTE_EDITOR_DATA, loadStatus: "ready" as const };
    commitEditorData(store, next);
    expect(store.data.current).toBe(next);
    expect(store.setData).toHaveBeenCalledWith(next);
  });
});
