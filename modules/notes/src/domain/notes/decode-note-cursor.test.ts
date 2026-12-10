// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { NoteDueListCursor } from "../../types.js";
import { decodeNoteCursor } from "./decode-note-cursor.js";
import { encodeNoteCursor } from "./encode-note-cursor.js";

const NOTE_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";

describe("note list cursor with the due sort", () => {
  it("round-trips a dated cursor and an undated one", () => {
    const dated: NoteDueListCursor = {
      sort: "due",
      direction: "asc",
      dueOn: "2026-12-20",
      updatedAt: "2026-01-02T03:04:05.000Z",
      noteId: NOTE_ID,
    };
    const undated: NoteDueListCursor = { ...dated, dueOn: null };

    expect(decodeNoteCursor(encodeNoteCursor(dated))).toEqual(dated);
    expect(decodeNoteCursor(encodeNoteCursor(undated))).toEqual(undated);
  });

  it("refuses a due cursor whose day is not in YYYY-MM-DD form", () => {
    const bad = Buffer.from(
      JSON.stringify({
        sort: "due",
        direction: "asc",
        dueOn: "20-12-2026",
        updatedAt: "2026-01-02T03:04:05.000Z",
        noteId: NOTE_ID,
      }),
      "utf8",
    ).toString("base64url");

    expect(decodeNoteCursor(bad)).toBeNull();
  });
});
