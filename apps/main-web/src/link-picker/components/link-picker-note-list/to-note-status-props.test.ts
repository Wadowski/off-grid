// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toNoteStatusProps } from "./to-note-status-props.js";

const retry = vi.fn(() => Promise.resolve());

describe("toNoteStatusProps", () => {
  it("offers a retry when the notes could not be loaded", () => {
    expect(toNoteStatusProps("failed", 0, false, retry)).toMatchObject({
      kind: "failed",
      textId: "linkPicker.loadFailed.note",
    });
  });

  it("shows a loading state while the notes load", () => {
    expect(toNoteStatusProps("loading", 0, false, retry)).toEqual({ kind: "loading" });
  });

  it("has no status when there are notes to show", () => {
    expect(toNoteStatusProps("ready", 2, true, retry)).toBeNull();
  });

  it("says there are no notes without a search and no match with one", () => {
    expect(toNoteStatusProps("ready", 0, false, retry)).toMatchObject({
      textId: "linkPicker.empty.note",
    });
    expect(toNoteStatusProps("ready", 0, true, retry)).toMatchObject({
      textId: "linkPicker.emptySearch.note",
    });
  });
});
