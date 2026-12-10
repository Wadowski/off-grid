// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SEARCH_GROUP_LIMIT } from "./constants.js";
import type { SearchCountLabel, SearchSourceState } from "./types.js";

export const countLabel = (state: SearchSourceState): SearchCountLabel => {
  const atLeast = state.items.length > SEARCH_GROUP_LIMIT || state.hasMore;
  return {
    atLeast,
    count: Math.min(state.items.length, SEARCH_GROUP_LIMIT),
  };
};
