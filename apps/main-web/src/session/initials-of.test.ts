// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { initialsOf } from "./initials-of.js";

describe("initialsOf", () => {
  it("takes the first letter of the first two words", () => {
    expect(initialsOf("Anna Kowalska")).toBe("AK");
    expect(initialsOf("Jan Maria Nowak")).toBe("JM");
  });

  it("ignores extra spaces and uppercases a single word", () => {
    expect(initialsOf("  ben  ")).toBe("B");
  });
});
