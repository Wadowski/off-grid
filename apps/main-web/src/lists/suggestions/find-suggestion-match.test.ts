// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findSuggestionMatch } from "./find-suggestion-match.js";

describe("findSuggestionMatch", () => {
  it.each([
    ["Oat milk", "oat", { start: 0, end: 3 }],
    ["Oat milk", "MIL", { start: 4, end: 7 }],
    ["Crème fraîche", "creme", { start: 0, end: 5 }],
    ["Cafe\u0301 beans", "cafe", { start: 0, end: 5 }],
    ["Goat cheese", "oat", { start: 1, end: 4 }],
    ["Oat  milk", "oat milk", { start: 0, end: 9 }],
  ])("finds %s for %s", (label, query, expected) => {
    expect(findSuggestionMatch(label, query)).toEqual(expected);
  });

  it("finds nothing when the text is not in the label", () => {
    expect(findSuggestionMatch("Oat milk", "bread")).toBeNull();
    expect(findSuggestionMatch("Oat milk", "  ")).toBeNull();
  });
});
