// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchCountLabel, SearchTab } from "../../../../../../../../global-search/types.js";

export type SearchTabsProps = {
  readonly idPrefix: string;
  readonly tabs: readonly SearchTab[];
  readonly selectedTab: SearchTab;
  readonly countsByTab: Readonly<Partial<Record<SearchTab, SearchCountLabel>>>;
  readonly onSelectTab: (tab: SearchTab) => void;
};
