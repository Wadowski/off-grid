// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { groupResults } from "./group-results.js";
import type { RegisteredSearchSource, SearchGroup, SearchSourceStates } from "./types.js";

export const displayGroups = (
  sources: readonly RegisteredSearchSource[],
  states: SearchSourceStates,
  isPending: boolean,
): SearchGroup[] =>
  isPending
    ? sources.map((source) => ({
        sourceId: source.id,
        labelTextId: source.labelTextId,
        status: "loading",
        items: [],
        hasMore: false,
      }))
    : groupResults(sources, states);
