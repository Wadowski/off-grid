// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FILE_SEARCH_MAX_DRIVE_IDS } from "@offgrid/contracts";
import type { SearchListType, SearchSourceId, SearchTab } from "./types.js";

export const SEARCH_DEBOUNCE_MS = 250;
export const SEARCH_GROUP_LIMIT = 5;
export const SEARCH_TAB_LIMIT = 25;
export const SEARCH_FETCH_LIMIT = 25;
export const SEARCH_QUERY_MAX_LENGTH = 200;
export const SEARCH_DRIVE_BATCH_SIZE = FILE_SEARCH_MAX_DRIVE_IDS;

export const SEARCH_TAB_TEXT_IDS = {
  all: "shell.search.tabs.all",
  events: "shell.search.tabs.events",
  files: "shell.search.tabs.files",
  notes: "shell.search.tabs.notes",
  lists: "shell.search.tabs.lists",
} as const satisfies Record<SearchTab, string>;

export const SEARCH_ERROR_TEXT_IDS = {
  events: "shell.search.error.events",
  files: "shell.search.error.files",
  notes: "shell.search.error.notes",
  lists: "shell.search.error.lists",
} as const satisfies Record<SearchSourceId, string>;

export const SEARCH_FAILED_TEXT_IDS = {
  events: "shell.search.failed.events",
  files: "shell.search.failed.files",
  notes: "shell.search.failed.notes",
  lists: "shell.search.failed.lists",
} as const satisfies Record<SearchSourceId, string>;

export const SEARCH_LIST_TYPE_TEXT_IDS = {
  general: "shell.search.listType.general",
  shopping: "shell.search.listType.shopping",
} as const satisfies Record<SearchListType, string>;

export const SEARCH_LIST_IN_TEXT_IDS = {
  general: "shell.search.listIn.general",
  shopping: "shell.search.listIn.shopping",
} as const satisfies Record<SearchListType, string>;
