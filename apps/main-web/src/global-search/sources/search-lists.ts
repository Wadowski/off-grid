// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { searchListHits } from "../../lists/search-list-hits.js";
import { SEARCH_FETCH_LIMIT } from "../constants.js";
import type { ListSearchResult, SearchSourceHits } from "../types.js";

export const searchLists = async (
  query: string,
  signal: AbortSignal,
): Promise<SearchSourceHits<ListSearchResult>> => {
  const page = await searchListHits(query, SEARCH_FETCH_LIMIT, signal);
  return { items: page.items, hasMore: page.hasMore };
};
