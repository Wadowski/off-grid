// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { NoteEditorMode } from "../types.js";
import { useNoteFormatting } from "./use-note-formatting.js";

const renderFormatting = (initialMode: NoteEditorMode) =>
  renderHook(() => useNoteFormatting("Wooden spoon", vi.fn(), initialMode));

describe("useNoteFormatting", () => {
  it("starts in the mode it is given", () => {
    expect(renderFormatting("raw").result.current.mode).toBe("raw");
    expect(renderFormatting("preview").result.current.mode).toBe("preview");
  });

  it("switches to Raw when a toolbar format is applied in Preview", () => {
    const { result } = renderFormatting("preview");

    act(() => result.current.applyToolbarFormat("bold"));

    expect(result.current.mode).toBe("raw");
  });
});
