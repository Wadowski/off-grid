// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SEARCH_FETCH_LIMIT } from "../constants.js";
import { searchLinkableEvents } from "../../files/files-api.js";
import type { CalendarEventHit, SearchSourceHits } from "../types.js";

export const searchEvents = async (
  query: string,
  signal: AbortSignal,
): Promise<SearchSourceHits<CalendarEventHit>> => {
  const page = await searchLinkableEvents(
    { query, order: "search", limit: SEARCH_FETCH_LIMIT },
    signal,
  );
  return { items: page.events, hasMore: page.nextCursor !== null };
};
