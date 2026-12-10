// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RegisteredSearchSource, SearchSourceId, SearchSourceState } from "./types.js";

export const loadSourceState = async (
  source: RegisteredSearchSource,
  query: string,
  signal: AbortSignal,
  update: (sourceId: SearchSourceId, state: SearchSourceState) => void,
): Promise<void> => {
  update(source.id, { status: "loading", items: [], hasMore: false });
  try {
    const page = await source.load(query, signal);
    if (!signal.aborted) {
      update(source.id, { status: "ready", items: page.items, hasMore: page.hasMore });
    }
  } catch {
    if (!signal.aborted) {
      update(source.id, { status: "error", items: [], hasMore: false });
    }
  }
};
