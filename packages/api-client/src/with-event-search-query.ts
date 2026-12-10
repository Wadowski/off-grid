// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarEventSearchOptions } from "./types.js";

export const withEventSearchQuery = (path: string, options: CalendarEventSearchOptions): string => {
  const params = new URLSearchParams();
  if (options.query !== undefined) {
    params.set("query", options.query);
  }
  if (options.from !== undefined) {
    params.set("from", options.from);
  }
  if (options.limit !== undefined) {
    params.set("limit", String(options.limit));
  }
  if (options.order !== undefined) {
    params.set("order", options.order);
  }
  if (options.cursor !== undefined) {
    params.set("cursor", options.cursor);
  }
  const query = params.toString();
  return query.length === 0 ? path : `${path}?${query}`;
};
