// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { itemsForTab } from "./items-for-tab.js";
import { visibleGroupsForTab } from "./visible-groups-for-tab.js";
import type { SearchGroup, SearchResultItem, SearchTab } from "./types.js";

export const flattenVisibleItems = (
  groups: readonly SearchGroup[],
  tab: SearchTab,
): SearchResultItem[] =>
  visibleGroupsForTab(groups, tab).flatMap((group) => [...itemsForTab(group, tab)]);
