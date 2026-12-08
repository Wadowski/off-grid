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


export const FOLDER_NAME_TAKEN_MESSAGE = "A folder with this name already exists here.";

export const FOLDER_TOO_DEEP_MESSAGE = "Folders are nested too deep.";

export const INVALID_MOVE_MESSAGE = "The folder cannot be moved there.";

export const FOLDER_NOT_TRASHED_MESSAGE = "The folder is not in the trash.";
