// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toReferenceCode } from "./to-reference-code.js";

describe("toReferenceCode", () => {
  it("derives a lowercase snake case code and drops diacritics", () => {
    expect(toReferenceCode("Nuts and seeds")).toBe("nuts_and_seeds");
    expect(toReferenceCode("  Mięso  ")).toBe("mieso");
  });

  it("returns null when the name has no letters or digits", () => {
    expect(toReferenceCode("!!! ---")).toBeNull();
  });

  it("returns null when the code would start with a digit", () => {
    expect(toReferenceCode("2 kinds")).toBeNull();
  });
});
