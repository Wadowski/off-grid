// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SEARCH_GROUP_LIMIT, SEARCH_TAB_LIMIT } from "./constants.js";
import type { SearchGroup, SearchResultItem, SearchTab } from "./types.js";

export const itemsForTab = (group: SearchGroup, tab: SearchTab): readonly SearchResultItem[] =>
  group.items.slice(0, tab === "all" ? SEARCH_GROUP_LIMIT : SEARCH_TAB_LIMIT);
