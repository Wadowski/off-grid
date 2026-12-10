// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileSearchRow, SearchSource } from "../types.js";
import { openFileSearchResult } from "./open-file-search-result.js";
import { searchFileRows } from "./search-file-rows.js";
import { toFileSearchResultItem } from "./to-file-search-result-item.js";

export const filesSource: SearchSource<FileSearchRow> = {
  id: "files",
  labelTextId: "shell.search.groups.files",
  search: searchFileRows,
  toResultItem: toFileSearchResultItem,
  open: openFileSearchResult,
};
