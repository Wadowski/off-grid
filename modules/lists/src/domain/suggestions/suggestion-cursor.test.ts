// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { decodeSuggestionCursor } from "./decode-suggestion-cursor.js";
import { encodeSuggestionCursor } from "./encode-suggestion-cursor.js";

describe("suggestion cursor", () => {
  const cursor = {
    prefix: true,
    useCount: 3,
    updatedAt: "2026-01-02T03:04:05.000Z",
    normalizedText: "milk",
  };

  it("round-trips", () => {
    expect(decodeSuggestionCursor(encodeSuggestionCursor(cursor))).toEqual(cursor);
  });

  it("refuses garbage, a wrong shape and bad base64", () => {
    const wrongShape = Buffer.from(JSON.stringify({ prefix: "yes" }), "utf8").toString("base64url");

    expect(decodeSuggestionCursor("not a cursor")).toBeNull();
    expect(decodeSuggestionCursor(wrongShape)).toBeNull();
    expect(decodeSuggestionCursor("%%%")).toBeNull();
  });

  it("refuses extra keys", () => {
    const extra = Buffer.from(JSON.stringify({ ...cursor, listId: "x" }), "utf8").toString(
      "base64url",
    );

    expect(decodeSuggestionCursor(extra)).toBeNull();
  });
});
