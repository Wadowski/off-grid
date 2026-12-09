// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { decodeNoteCursor } from "./decode-note-cursor.js";
import { decodeNoteSearchCursor } from "./decode-note-search-cursor.js";
import { encodeNoteSearchCursor } from "./encode-note-search-cursor.js";
import { encodeNoteCursor } from "./encode-note-cursor.js";
import { toSearchQueryDigest } from "./to-search-query-digest.js";

describe("note search cursor", () => {
  const cursor = {
    kind: "search" as const,
    offset: 50,
    queryDigest: toSearchQueryDigest("gift"),
  };

  it("decodes what it encodes", () => {
    expect(decodeNoteSearchCursor(encodeNoteSearchCursor(cursor))).toEqual(cursor);
  });

  it("refuses a value that is not base64 JSON", () => {
    expect(decodeNoteSearchCursor("%%%")).toBeNull();
  });

  it("refuses a negative offset", () => {
    expect(decodeNoteSearchCursor(encodeNoteSearchCursor({ ...cursor, offset: -1 }))).toBeNull();
  });

  it("refuses a list cursor, and a search cursor is refused by the list decoder", () => {
    const listCursor = encodeNoteCursor({
      pinned: false,
      sortValue: "2026-12-01T10:00:00.000Z",
      noteId: "7f3c2a1e-4b5d-4c6e-8f9a-0b1c2d3e4f50",
      sort: "updated",
      direction: "desc",
    });

    expect(decodeNoteSearchCursor(listCursor)).toBeNull();
    expect(decodeNoteCursor(encodeNoteSearchCursor(cursor))).toBeNull();
  });
});
