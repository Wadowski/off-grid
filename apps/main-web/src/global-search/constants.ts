// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FILE_SEARCH_MAX_DRIVE_IDS } from "@offgrid/contracts";
import type { SearchSourceId, SearchTab } from "./types.js";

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
} as const satisfies Record<SearchTab, string>;

export const SEARCH_ERROR_TEXT_IDS = {
  events: "shell.search.error.events",
  files: "shell.search.error.files",
  notes: "shell.search.error.notes",
} as const satisfies Record<SearchSourceId, string>;

export const SEARCH_FAILED_TEXT_IDS = {
  events: "shell.search.failed.events",
  files: "shell.search.failed.files",
  notes: "shell.search.failed.notes",
} as const satisfies Record<SearchSourceId, string>;
