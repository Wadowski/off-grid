// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteViewOption, OwnerCollections, OwnerTags } from "./types.js";

export const PERSONAL_OWNER = "personal";

export const SMART_VIEW_ALL = "all";
export const SMART_VIEW_PINNED = "pinned";
export const SMART_VIEW_ARCHIVED = "archived";
export const SMART_VIEW_TRASH = "trash";

export const TAG_CLOUD_LIMIT = 5;

export const NOTES_ROUTE_ROOT = "/notes";
export const NOTES_DEFAULT_PATH = "/notes/personal/all";

export const EMPTY_OWNER_COLLECTIONS: OwnerCollections = {
  status: "loading",
  folders: [],
  counts: { all: 0, pinned: 0, archived: 0 },
  trashCount: 0,
};

export const EMPTY_OWNER_TAGS: OwnerTags = { status: "loading", tags: [] };

export const NOTES_PAGE_SIZE = 50;
export const NOTES_SEARCH_DEBOUNCE_MS = 300;
export const NOTES_SEARCH_MAX_LENGTH = 200;
export const NOTES_VIEW_PREFERENCE_KEY = "offgrid.notes.view-mode";

export const NOTE_SORT_OPTIONS = [
  { sort: "updated", direction: "desc", labelTextId: "notes.mobile.sortUpdatedDesc" },
  { sort: "updated", direction: "asc", labelTextId: "notes.mobile.sortUpdatedAsc" },
  { sort: "created", direction: "desc", labelTextId: "notes.mobile.sortCreatedDesc" },
  { sort: "created", direction: "asc", labelTextId: "notes.mobile.sortCreatedAsc" },
] as const;

export const DEFAULT_NOTE_SORT_OPTION = NOTE_SORT_OPTIONS[0];

export const NOTE_VIEW_OPTIONS: readonly NoteViewOption[] = [
  { value: "grid", icon: "grid_view", ariaLabelTextId: "notes.mobile.viewGrid" },
  { value: "list", icon: "view_list", ariaLabelTextId: "notes.mobile.viewList" },
];
