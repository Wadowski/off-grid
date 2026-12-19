// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SuggestionSortKey } from "../../types.js";

export const compareSuggestionOrder = (
  left: SuggestionSortKey,
  right: SuggestionSortKey,
): number => {
  if (left.prefix !== right.prefix) {
    return left.prefix ? -1 : 1;
  }
  if (left.useCount !== right.useCount) {
    return right.useCount - left.useCount;
  }
  const byRecency = Date.parse(right.updatedAt) - Date.parse(left.updatedAt);
  if (byRecency !== 0) {
    return byRecency;
  }
  if (left.normalizedText === right.normalizedText) {
    return 0;
  }
  return left.normalizedText < right.normalizedText ? -1 : 1;
};
