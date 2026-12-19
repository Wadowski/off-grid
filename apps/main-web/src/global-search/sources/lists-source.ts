// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListSearchResult, SearchSource } from "../types.js";
import { openListResult } from "./open-list-result.js";
import { searchLists } from "./search-lists.js";
import { toListResultItem } from "./to-list-result-item.js";

export const listsSource: SearchSource<ListSearchResult> = {
  id: "lists",
  labelTextId: "shell.search.groups.lists",
  search: searchLists,
  toResultItem: toListResultItem,
  open: openListResult,
};
