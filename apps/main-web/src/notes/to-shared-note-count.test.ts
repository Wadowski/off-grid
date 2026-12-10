// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toSharedNoteCount } from "./to-shared-note-count.js";

const group = (noteCount: number) => ({
  sharedByUserId: "user-1",
  sharedByDisplayName: "Anna",
  notes: Array.from({ length: noteCount }, (_, index) => ({ id: `note-${index}` })),
});

describe("toSharedNoteCount", () => {
  it("counts the notes across every sharer group", () => {
    expect(toSharedNoteCount([group(2), group(1)] as never)).toBe(3);
  });

  it("returns zero when nobody shared a note", () => {
    expect(toSharedNoteCount([])).toBe(0);
  });
});
