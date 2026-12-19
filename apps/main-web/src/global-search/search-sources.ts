// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createSearchSource } from "./create-search-source.js";
import { eventsSource } from "./sources/events-source.js";
import { filesSource } from "./sources/files-source.js";
import { listsSource } from "./sources/lists-source.js";
import { notesSource } from "./sources/notes-source.js";
import type { RegisteredSearchSource } from "./types.js";

export const SEARCH_SOURCES: readonly RegisteredSearchSource[] = [
  createSearchSource(eventsSource),
  createSearchSource(notesSource),
  createSearchSource(filesSource),
  createSearchSource(listsSource),
];
