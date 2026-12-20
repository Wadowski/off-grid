// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { sameTypeCodes } from "./same-type-codes.js";

describe("sameTypeCodes", () => {
  it("is true for the same sorted codes", () => {
    expect(sameTypeCodes(["pasta", "soups"], ["pasta", "soups"])).toBe(true);
  });

  it("is true for two empty sets", () => {
    expect(sameTypeCodes([], [])).toBe(true);
  });

  it("is false when a code is added, removed or replaced", () => {
    expect(sameTypeCodes(["pasta"], ["pasta", "soups"])).toBe(false);
    expect(sameTypeCodes(["pasta", "soups"], ["pasta"])).toBe(false);
    expect(sameTypeCodes(["pasta"], ["soups"])).toBe(false);
  });
});
