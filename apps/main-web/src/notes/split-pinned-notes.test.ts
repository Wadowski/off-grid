// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { splitPinnedNotes } from "./split-pinned-notes.js";
import type { NoteListItem } from "./types.js";

const note = (id: string, pinned: boolean) => ({ id, pinned }) as unknown as NoteListItem;

describe("splitPinnedNotes", () => {
  it("separates pinned notes from the recent ones and keeps their order", () => {
    const result = splitPinnedNotes([note("a", true), note("b", false), note("c", true)]);
    expect(result.pinned.map((item) => item.id)).toEqual(["a", "c"]);
    expect(result.recent.map((item) => item.id)).toEqual(["b"]);
  });
});
