// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RankedItemSuggestion, SuggestionCursor } from "../../types.js";

export const toSuggestionCursor = (suggestion: RankedItemSuggestion): SuggestionCursor => ({
  prefix: suggestion.prefix,
  useCount: suggestion.useCount,
  updatedAt: suggestion.updatedAt,
  normalizedText: suggestion.normalizedText,
});
