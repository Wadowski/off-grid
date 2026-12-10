// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchSource, SearchSourcePage } from "./types.js";

export const loadRegisteredPage = async <Raw>(
  source: SearchSource<Raw>,
  query: string,
  signal: AbortSignal,
): Promise<SearchSourcePage> => {
  const hits = await source.search(query, signal);
  return {
    items: hits.items.map((raw) => source.toResultItem(raw)),
    hasMore: hits.hasMore,
  };
};
