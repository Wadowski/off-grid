// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findLineStart } from "./find-line-start.js";

describe("findLineStart", () => {
  it("returns zero for the first line", () => {
    expect(findLineStart("Milk\nEggs", 2)).toBe(0);
  });

  it("returns the index after the newline for a later line", () => {
    expect(findLineStart("Milk\nEggs", 6)).toBe(5);
  });

  it("returns zero at the very start of the text", () => {
    expect(findLineStart("\nMilk", 0)).toBe(0);
  });
});
