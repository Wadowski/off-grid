// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RankedItemSuggestion, SuggestionSourceRow } from "../../types.js";
import { compareSuggestionOrder } from "./compare-suggestion-order.js";

export const rankItemSuggestions = (
  rows: readonly SuggestionSourceRow[],
  normalizedQuery: string,
): RankedItemSuggestion[] => {
  const groups = new Map<string, { latest: SuggestionSourceRow; useCount: number }>();
  for (const row of rows) {
    const group = groups.get(row.normalizedText);
    if (group === undefined) {
      groups.set(row.normalizedText, { latest: row, useCount: 1 });
    } else {
      group.useCount += 1;
      if (row.updatedAt.getTime() > group.latest.updatedAt.getTime()) {
        group.latest = row;
      }
    }
  }
  return [...groups.values()]
    .map(({ latest, useCount }) => ({
      text: latest.text,
      normalizedText: latest.normalizedText,
      useCount,
      updatedAt: latest.updatedAt.toISOString(),
      prefix: latest.normalizedText.startsWith(normalizedQuery),
    }))
    .sort(compareSuggestionOrder);
};
