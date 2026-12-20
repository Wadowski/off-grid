// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { distinctTypeCodes } from "./distinct-type-codes.js";

describe("distinctTypeCodes", () => {
  it("drops repeated codes and sorts the rest", () => {
    expect(distinctTypeCodes(["vegetarian", "pasta", "vegetarian"])).toEqual([
      "pasta",
      "vegetarian",
    ]);
  });

  it("returns an empty list for no codes", () => {
    expect(distinctTypeCodes([])).toEqual([]);
  });
});
