// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { RankedItemSuggestion } from "../../types.js";
import { pageItemSuggestions } from "./page-item-suggestions.js";

const entry = (normalizedText: string, useCount: number): RankedItemSuggestion => ({
  text: normalizedText,
  normalizedText,
  useCount,
  updatedAt: "2026-01-01T00:00:00.000Z",
  prefix: true,
});

const ranked = [entry("a", 5), entry("b", 4), entry("c", 3), entry("d", 2), entry("e", 1)];

describe("pageItemSuggestions", () => {
  it("returns the first page and says more follow", () => {
    const slice = pageItemSuggestions(ranked, null, 2);

    expect(slice.items.map((item) => item.text)).toEqual(["a", "b"]);
    expect(slice.hasMore).toBe(true);
  });

  it("continues after the cursor", () => {
    const slice = pageItemSuggestions(ranked, ranked[1], 2);

    expect(slice.items.map((item) => item.text)).toEqual(["c", "d"]);
    expect(slice.hasMore).toBe(true);
  });

  it("marks the last page", () => {
    const slice = pageItemSuggestions(ranked, ranked[2], 2);

    expect(slice.items.map((item) => item.text)).toEqual(["d", "e"]);
    expect(slice.hasMore).toBe(false);
  });

  it("returns an empty page past the end", () => {
    expect(pageItemSuggestions(ranked, ranked[4], 2)).toEqual({ items: [], hasMore: false });
  });

  it("continues after a cursor whose row has disappeared", () => {
    const slice = pageItemSuggestions(
      ranked,
      { ...ranked[1], normalizedText: "b2", useCount: 4 },
      2,
    );

    expect(slice.items.map((item) => item.text)).toEqual(["c", "d"]);
  });
});
