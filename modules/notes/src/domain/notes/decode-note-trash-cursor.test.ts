// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { decodeNoteTrashCursor } from "./decode-note-trash-cursor.js";
import { encodeNoteTrashCursor } from "./encode-note-trash-cursor.js";

describe("note trash cursor", () => {
  const cursor = {
    deletedAt: "2026-12-01T10:00:00.000Z",
    noteId: "7f3c2a1e-4b5d-4c6e-8f9a-0b1c2d3e4f50",
  };

  it("decodes what it encodes", () => {
    expect(decodeNoteTrashCursor(encodeNoteTrashCursor(cursor))).toEqual(cursor);
  });

  it("refuses a value that is not base64 JSON", () => {
    expect(decodeNoteTrashCursor("%%%")).toBeNull();
  });

  it("refuses a cursor with the list fields of another sort", () => {
    const listCursor = Buffer.from(
      JSON.stringify({
        pinned: false,
        sortValue: cursor.deletedAt,
        noteId: cursor.noteId,
        sort: "updated",
        direction: "desc",
      }),
      "utf8",
    ).toString("base64url");

    expect(decodeNoteTrashCursor(listCursor)).toBeNull();
  });
});
