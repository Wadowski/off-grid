// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decodeNoteCursor } from "./decode-note-cursor.js";
import { encodeNoteCursor } from "./encode-note-cursor.js";

describe("note list cursor", () => {
  const cursor = {
    pinned: true,
    sortValue: "2026-12-07T09:22:24.514Z",
    noteId: randomUUID(),
    sort: "updated" as const,
    direction: "desc" as const,
  };

  it("decodes what it encodes", () => {
    expect(decodeNoteCursor(encodeNoteCursor(cursor))).toEqual(cursor);
  });

  it("refuses text that is not a cursor", () => {
    expect(decodeNoteCursor("not-a-cursor")).toBeNull();
  });

  it("refuses a cursor with an unknown field", () => {
    const tampered = Buffer.from(JSON.stringify({ ...cursor, extra: 1 }), "utf8").toString(
      "base64url",
    );
    expect(decodeNoteCursor(tampered)).toBeNull();
  });
});
