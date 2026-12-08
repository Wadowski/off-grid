// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DAY_MS } from "@offgrid/background-worker";

export const VERSION_CONFLICT_MESSAGE = "The note was changed in the meantime.";

export const CHECKLIST_ITEM_PATTERN = /^\s*[-*+]\s+\[( |x|X)\](\s|$)/;

export const CHECKLIST_MARKER_PATTERN = /^(\s*[-*+]\s+\[)( |x|X)(?=\])/;

export const NOTE_SORT_COLUMN = {
  updated: "updatedAt",
  created: "createdAt",
} as const;

export const NO_FAMILY_MESSAGE = "This needs an active family.";

export const INVALID_CURSOR_MESSAGE = "The cursor is not valid for this list.";

export const UNAVAILABLE_FILTER_MESSAGE = "The hasOpenTodos filter is not available yet.";

export const NOT_TRASHED_MESSAGE =
  "The note is not in the trash, so it cannot be deleted permanently.";

export const NOTES_TRASH_PURGE_INTERVAL_MS = DAY_MS;

export const NOTES_TRASH_PURGE_FIRST_RUN_DELAY_MS = 2 * 60 * 1000;

export const NOTES_TRASH_PURGE_PAGE_SIZE = 100;
