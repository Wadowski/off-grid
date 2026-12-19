// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { decodeIngredientCursor } from "./decode-ingredient-cursor.js";
import { encodeIngredientCursor } from "./encode-ingredient-cursor.js";

const cursor = { nameKey: "żurek", id: "0b9d4f6e-2f0e-4d62-8d0a-0c2f6a1f3a11" };

describe("ingredient cursor", () => {
  it("round-trips a cursor", () => {
    expect(decodeIngredientCursor(encodeIngredientCursor(cursor))).toEqual(cursor);
  });

  it.each([
    ["text that is not a cursor", "not-a-cursor"],
    ["json of the wrong shape", Buffer.from('{"a":1}').toString("base64url")],
    ["an id that is not a uuid", Buffer.from('["oats","x"]').toString("base64url")],
  ])("refuses %s", (_label, encoded) => {
    expect(decodeIngredientCursor(encoded)).toBeNull();
  });
});
