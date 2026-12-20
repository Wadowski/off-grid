// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decodeListCursor } from "./decode-list-cursor.js";
import { encodeListCursor } from "./encode-list-cursor.js";

describe("list cursor", () => {
  it("round-trips the sort value and the list id", () => {
    const cursor = { sortValue: "2026-12-18T10:00:00.000Z", id: randomUUID() };
    expect(decodeListCursor(encodeListCursor(cursor))).toEqual(cursor);
  });

  it("round-trips a title as the sort value", () => {
    const cursor = { sortValue: "Books", id: randomUUID() };
    expect(decodeListCursor(encodeListCursor(cursor))).toEqual(cursor);
  });

  it("refuses a cursor that is not a list cursor", () => {
    expect(decodeListCursor("not-a-cursor")).toBeNull();
    expect(
      decodeListCursor(Buffer.from('{"sortValue":"x","id":"y"}').toString("base64url")),
    ).toBeNull();
  });
});
