// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { initialsOf } from "./initials-of.js";

describe("initialsOf", () => {
  it("takes the first letter of the first two words", () => {
    expect(initialsOf("Ada Lovelace Byron")).toBe("AL");
  });

  it("ignores extra spaces and uppercases the letters", () => {
    expect(initialsOf("  ben   carter ")).toBe("BC");
  });
});
