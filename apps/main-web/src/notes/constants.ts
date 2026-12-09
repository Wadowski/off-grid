// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteListSortSchema } from "@offgrid/contracts";
import type {
  NotesListSnapshot,
  NotesListSortValue,
  OwnerCollections,
  OwnerTags,
} from "./types.js";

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

export const NOTES_LIST_PAGE_SIZE = 50;

export const NOTES_LIST_FILTER_DEBOUNCE_MS = 250;

export const NOTES_LIST_SORT_PREFERENCE_KEY = "offgrid.notes.listSortPreference";

export const DEFAULT_NOTES_LIST_SORT = "updated";

const NOTES_LIST_SORT_VALUES = noteListSortSchema.options;

export const NOTES_LIST_SORT_ORDERS = {
  updated: { sort: "updated", direction: "desc" },
  created: { sort: "created", direction: "desc" },
  title: { sort: "title", direction: "asc" },
} as const satisfies Record<NotesListSortValue, unknown>;

const NOTES_LIST_SORT_LABEL_IDS = {
  updated: "notes.list.sortUpdated",
  created: "notes.list.sortCreated",
  title: "notes.list.sortTitle",
} as const satisfies Record<NotesListSortValue, string>;

export const NOTES_LIST_SORT_OPTIONS = NOTES_LIST_SORT_VALUES.map((value) => ({
  value,
  labelTextId: NOTES_LIST_SORT_LABEL_IDS[value],
}));

export const NOTES_LIST_SKELETON_COUNT = 4;

export const EMPTY_NOTES_LIST_SNAPSHOT: NotesListSnapshot = {
  items: [],
  total: 0,
  nextCursor: null,
  status: "loading",
  isLoadingMore: false,
  loadMoreFailed: false,
};
