// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RegisteredSearchSource, SearchTab } from "./types.js";

export const tabsOfSources = (sources: readonly RegisteredSearchSource[]): SearchTab[] => [
  "all",
  ...sources.map((source) => source.id),
];
