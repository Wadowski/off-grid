// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { SuggestionSourceRow } from "../../types.js";
import { rankItemSuggestions } from "./rank-item-suggestions.js";

const row = (text: string, normalizedText: string, updatedAt: string): SuggestionSourceRow => ({
  text,
  normalizedText,
  updatedAt: new Date(updatedAt),
});

describe("rankItemSuggestions", () => {
  it("puts prefix matches before contains matches", () => {
    const ranked = rankItemSuggestions(
      [
        row("Oat milk", "oat milk", "2026-01-03T00:00:00.000Z"),
        row("Milk", "milk", "2026-01-01T00:00:00.000Z"),
      ],
      "mi",
    );

    expect(ranked.map((entry) => entry.text)).toEqual(["Milk", "Oat milk"]);
    expect(ranked.map((entry) => entry.prefix)).toEqual([true, false]);
  });

  it("groups by normalized text and counts the rows", () => {
    const ranked = rankItemSuggestions(
      [
        row("Crème", "creme", "2026-01-01T00:00:00.000Z"),
        row("creme", "creme", "2026-01-02T00:00:00.000Z"),
        row("CREME", "creme", "2026-01-03T00:00:00.000Z"),
      ],
      "cr",
    );

    expect(ranked).toHaveLength(1);
    expect(ranked[0]).toMatchObject({ useCount: 3, text: "CREME" });
  });

  it("shows the text of the most recently updated row", () => {
    const ranked = rankItemSuggestions(
      [
        row("Milk", "milk", "2026-01-02T00:00:00.000Z"),
        row("milk 1l", "milk", "2026-01-01T00:00:00.000Z"),
      ],
      "mi",
    );

    expect(ranked[0].text).toBe("Milk");
  });

  it("orders by use count, then recency, then normalized text", () => {
    const ranked = rankItemSuggestions(
      [
        row("Bread", "bread", "2026-01-01T00:00:00.000Z"),
        row("Butter", "butter", "2026-01-01T00:00:00.000Z"),
        row("Beans", "beans", "2026-01-05T00:00:00.000Z"),
        row("Bacon", "bacon", "2026-01-01T00:00:00.000Z"),
        row("Bacon", "bacon", "2026-01-01T00:00:00.000Z"),
      ],
      "b",
    );

    expect(ranked.map((entry) => entry.normalizedText)).toEqual([
      "bacon",
      "beans",
      "bread",
      "butter",
    ]);
  });

  it("returns nothing for no rows", () => {
    expect(rankItemSuggestions([], "a")).toEqual([]);
  });
});
