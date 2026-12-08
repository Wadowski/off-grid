// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const VERSION_CONFLICT_MESSAGE = "The note was changed in the meantime.";

export const NO_TODO_COUNT = 0;

export const NOTE_SORT_COLUMN = {
  updated: "updatedAt",
  created: "createdAt",
} as const;

export const NO_FAMILY_MESSAGE = "This needs an active family.";

export const INVALID_CURSOR_MESSAGE = "The cursor is not valid for this list.";

export const UNAVAILABLE_FILTER_MESSAGE = "The hasOpenTodos filter is not available yet.";

export const NOT_TRASHED_MESSAGE =
  "The note is not in the trash, so it cannot be deleted permanently.";
