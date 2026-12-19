// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { describe, expect, it } from "vitest";
import { decodeShareTargetCursor } from "./decode-share-target-cursor.js";
import { encodeShareTargetCursor } from "./encode-share-target-cursor.js";

const CURSOR = { displayName: "Anna", userId: "7b9e9c3e-0c4a-4f7e-9c6e-1f2a3b4c5d6e" };

describe("share target cursor", () => {
  it("round-trips a cursor", () => {
    expect(decodeShareTargetCursor(encodeShareTargetCursor(CURSOR))).toEqual(CURSOR);
  });

  it("refuses a value that is not a cursor", () => {
    expect(decodeShareTargetCursor("not-a-cursor")).toBeNull();
    expect(decodeShareTargetCursor(Buffer.from("[]").toString("base64url"))).toBeNull();
  });
});
