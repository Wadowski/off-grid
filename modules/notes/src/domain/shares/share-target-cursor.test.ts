// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decodeShareTargetCursor } from "./decode-share-target-cursor.js";
import { encodeShareTargetCursor } from "./encode-share-target-cursor.js";

describe("share target cursor", () => {
  it("decodes what it encoded", () => {
    const cursor = { displayName: "Anna", userId: randomUUID() };

    expect(decodeShareTargetCursor(encodeShareTargetCursor(cursor))).toEqual(cursor);
  });

  it("refuses text that is not a cursor", () => {
    expect(decodeShareTargetCursor("not-a-cursor")).toBeNull();
    expect(
      decodeShareTargetCursor(Buffer.from('{"displayName":"A"}').toString("base64url")),
    ).toBeNull();
  });
});
