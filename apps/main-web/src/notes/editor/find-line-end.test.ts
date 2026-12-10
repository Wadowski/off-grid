// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findLineEnd } from "./find-line-end.js";

describe("findLineEnd", () => {
  it("returns the index of the newline that ends the line", () => {
    expect(findLineEnd("Milk\nEggs", 1)).toBe(4);
  });

  it("returns the end of the text on the last line", () => {
    expect(findLineEnd("Milk\nEggs", 6)).toBe(9);
  });
});
