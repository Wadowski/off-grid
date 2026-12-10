// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RegisteredSearchSource, SearchSourceId } from "./types.js";

export const findSource = (
  sources: readonly RegisteredSearchSource[],
  sourceId: SearchSourceId,
): RegisteredSearchSource | undefined => sources.find((source) => source.id === sourceId);
