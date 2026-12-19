// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RankedItemSuggestion, SuggestionCursor, SuggestionSlice } from "../../types.js";
import { compareSuggestionOrder } from "./compare-suggestion-order.js";

export const pageItemSuggestions = (
  ranked: readonly RankedItemSuggestion[],
  cursor: SuggestionCursor | null,
  limit: number,
): SuggestionSlice => {
  const remaining =
    cursor === null ? ranked : ranked.filter((entry) => compareSuggestionOrder(entry, cursor) > 0);
  return { items: remaining.slice(0, limit), hasMore: remaining.length > limit };
};
