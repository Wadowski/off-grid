// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NOTES_VIEW_PREFERENCE_KEY } from "./constants.js";
import { useNotesViewMode } from "./use-notes-view-mode.js";

describe("useNotesViewMode", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("defaults to the grid view when nothing is stored", () => {
    const { result } = renderHook(() => useNotesViewMode());
    expect(result.current[0]).toBe("grid");
  });

  it("falls back to the grid view for an invalid stored value", () => {
    window.localStorage.setItem(NOTES_VIEW_PREFERENCE_KEY, JSON.stringify("tiles"));
    const { result } = renderHook(() => useNotesViewMode());
    expect(result.current[0]).toBe("grid");
  });

  it("returns the stored list view", () => {
    window.localStorage.setItem(NOTES_VIEW_PREFERENCE_KEY, JSON.stringify("list"));
    const { result } = renderHook(() => useNotesViewMode());
    expect(result.current[0]).toBe("list");
  });

  it("persists a changed view mode", () => {
    const { result } = renderHook(() => useNotesViewMode());
    act(() => {
      result.current[1]("list");
    });
    expect(result.current[0]).toBe("list");
    expect(window.localStorage.getItem(NOTES_VIEW_PREFERENCE_KEY)).toBe(JSON.stringify("list"));
  });
});
