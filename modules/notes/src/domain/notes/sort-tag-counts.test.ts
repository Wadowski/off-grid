// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { sortTagCounts } from "./sort-tag-counts.js";

describe("sortTagCounts", () => {
  it("sorts the tags with the most notes first", () => {
    expect(
      sortTagCounts([
        { tag: "gifts", count: 1 },
        { tag: "recipes", count: 3 },
      ]),
    ).toEqual([
      { tag: "recipes", count: 3 },
      { tag: "gifts", count: 1 },
    ]);
  });

  it("sorts tags with the same count by name", () => {
    expect(
      sortTagCounts([
        { tag: "week_end", count: 2 },
        { tag: "breakfast", count: 2 },
        { tag: "to-do", count: 2 },
      ]),
    ).toEqual([
      { tag: "breakfast", count: 2 },
      { tag: "to-do", count: 2 },
      { tag: "week_end", count: 2 },
    ]);
  });

  it("returns an empty list for no tags", () => {
    expect(sortTagCounts([])).toEqual([]);
  });

  it("does not change the order of the input", () => {
    const input = [
      { tag: "gifts", count: 1 },
      { tag: "recipes", count: 3 },
    ];

    sortTagCounts(input);

    expect(input[0]?.tag).toBe("gifts");
  });
});
