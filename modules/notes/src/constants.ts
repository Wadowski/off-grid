// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DAY_MS } from "@offgrid/background-worker";
import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
} from "@offgrid/contracts";

export const VERSION_CONFLICT_MESSAGE = "The note was changed in the meantime.";

export const CHECKLIST_ITEM_PATTERN = /^\s*[-*+]\s+\[( |x|X)\](\s|$)/;

export const CHECKLIST_MARKER_PATTERN = /^(\s*[-*+]\s+\[)( |x|X)(?=\])/;

export const NOTE_SORT_COLUMN = {
  updated: "updatedAt",
  created: "createdAt",
  title: "title",
} as const;

export const NO_FAMILY_MESSAGE = "This needs an active family.";

export const INVALID_CURSOR_MESSAGE = "The cursor is not valid for this list.";

export const FOLDER_NAME_TAKEN_MESSAGE = "A folder with this name already exists here.";

export const FOLDER_TOO_DEEP_MESSAGE = "Folders are nested too deep.";

export const INVALID_MOVE_MESSAGE = "The folder cannot be moved there.";

export const FOLDER_NOT_TRASHED_MESSAGE = "The folder is not in the trash.";

export const NOT_TRASHED_MESSAGE =
  "The note is not in the trash, so it cannot be deleted permanently.";

export const NOTES_TRASH_PURGE_INTERVAL_MS = DAY_MS;

export const NOTES_TRASH_PURGE_FIRST_RUN_DELAY_MS = 2 * 60 * 1000;

export const NOTES_TRASH_PURGE_PAGE_SIZE = 100;

export const FAMILY_MEMBER_ROLE_EVENTS = [
  familyMemberAddedV1,
  familyMemberUpdatedV1,
  familyMemberRemovedV1,
] as const;

export const UNKNOWN_PERSON_NAME = "Unknown person";

export const SHARE_TARGET_REFUSED_MESSAGE = "This person cannot be chosen.";
export const NOTE_SEARCH_WORD_LIMIT = 10;

export const NOTE_SEARCH_MATCH_LIMIT = 500;

export const MAX_NOTE_MENTIONS = 50;
