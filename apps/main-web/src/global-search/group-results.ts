// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RegisteredSearchSource, SearchGroup, SearchSourceStates } from "./types.js";

export const groupResults = (
  sources: readonly RegisteredSearchSource[],
  states: SearchSourceStates,
): SearchGroup[] =>
  sources.map((source) => ({
    sourceId: source.id,
    labelTextId: source.labelTextId,
    ...states[source.id],
  }));
