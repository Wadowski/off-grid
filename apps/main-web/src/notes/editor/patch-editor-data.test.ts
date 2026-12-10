// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { EMPTY_NOTE_EDITOR_DATA } from "../constants.js";
import { patchEditorData } from "./patch-editor-data.js";
import type { NoteEditorStore } from "../types.js";

describe("patchEditorData", () => {
  it("merges the changes into the current data and commits the result", () => {
    const store: NoteEditorStore = {
      data: { current: EMPTY_NOTE_EDITOR_DATA },
      timer: { current: null },
      setData: vi.fn(),
    };
    patchEditorData(store, { inFlight: true });
    expect(store.data.current).toEqual({ ...EMPTY_NOTE_EDITOR_DATA, inFlight: true });
    expect(store.setData).toHaveBeenCalledTimes(1);
  });
});
