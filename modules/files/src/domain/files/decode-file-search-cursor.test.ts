// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { decodeFileSearchCursor } from "./decode-file-search-cursor.js";
import { encodeFileSearchCursor } from "./encode-file-search-cursor.js";

const FILE_ID = "22222222-2222-4222-8222-222222222222";

const encodeJson = (value: unknown): string =>
  Buffer.from(JSON.stringify(value)).toString("base64url");

describe("decodeFileSearchCursor", () => {
  it("reads back the cursor that encodeFileSearchCursor wrote", () => {
    const cursor = { name: "Plan.pdf", fileId: FILE_ID };

    expect(decodeFileSearchCursor(encodeFileSearchCursor(cursor))).toEqual(cursor);
  });

  it("returns null for text that is not base64url-encoded JSON", () => {
    expect(decodeFileSearchCursor("%%%not-a-cursor%%%")).toBeNull();
  });

  it("returns null when the file id is not a uuid", () => {
    expect(decodeFileSearchCursor(encodeJson({ name: "a", fileId: "nope" }))).toBeNull();
  });

  it("returns null for an empty name", () => {
    expect(decodeFileSearchCursor(encodeJson({ name: "", fileId: FILE_ID }))).toBeNull();
  });
});
