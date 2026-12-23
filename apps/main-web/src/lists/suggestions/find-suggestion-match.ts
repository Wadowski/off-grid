// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { normalizeListItemText } from "@offgrid/contracts";
import type { SuggestionMatch } from "@offgrid/ui";
import { findMatchEnd } from "./find-match-end.js";
import { LEADING_OR_TRAILING_SPACE } from "./constants.js";

export const findSuggestionMatch = (label: string, query: string): SuggestionMatch | null => {
  const target = normalizeListItemText(query);
  if (target.length === 0) {
    return null;
  }
  for (let start = 0; start < label.length; start += 1) {
    const end = findMatchEnd(label, start, target);
    if (end !== null && !LEADING_OR_TRAILING_SPACE.test(label.slice(start, end))) {
      return { start, end };
    }
  }
  return null;
};
