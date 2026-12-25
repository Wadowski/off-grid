// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCounts, ListsSortValue, ListsView } from "./types.js";

export const LISTS_ROUTE_ROOT = "/lists";

export const LISTS_DEFAULT_VIEW = "all";

export const LISTS_DEFAULT_PATH = `${LISTS_ROUTE_ROOT}/${LISTS_DEFAULT_VIEW}`;

export const LISTS_FAMILY_VIEW_PREFIX = "family-";

export const LISTS_SHARED_VIEW_PREFIX = "shared-";

export const LISTS_LIST_PAGE_SIZE = 50;

export const LISTS_LIST_FILTER_DEBOUNCE_MS = 250;

export const LISTS_LIST_SORT_PREFERENCE_KEY = "offgrid.lists.listSortPreference";

export const DEFAULT_LISTS_LIST_SORT: ListsSortValue = "updated";

export const LISTS_LIST_SKELETON_COUNT = 4;

export const LISTS_LIST_SORT_ORDERS = {
  updated: { sort: "updated", direction: "desc" },
  created: { sort: "created", direction: "desc" },
  title: { sort: "title", direction: "asc" },
} as const satisfies Record<ListsSortValue, unknown>;

export const LISTS_LIST_SORT_OPTIONS = [
  { value: "updated", labelTextId: "lists.list.sortUpdated" },
  { value: "created", labelTextId: "lists.list.sortCreated" },
  { value: "title", labelTextId: "lists.list.sortName" },
] as const;

export const LISTS_FIXED_VIEWS: readonly ListsView[] = [
  { kind: "all" },
  { kind: "general" },
  { kind: "shopping" },
  { kind: "personal" },
  { kind: "trash" },
];

export const EMPTY_LISTS_LIST_SNAPSHOT = {
  items: [],
  total: 0,
  nextCursor: null,
  status: "loading",
  isLoadingMore: false,
  loadMoreFailed: false,
} as const;

export const EMPTY_LIST_COUNTS: ListCounts = {
  all: 0,
  general: 0,
  shopping: 0,
  personal: 0,
  families: [],
  trash: 0,
};

export const EMPTY_LISTS_LIST_STATE = {
  items: [],
  total: 0,
  status: "ready",
  hasMore: false,
  isLoadingMore: false,
  loadMoreFailed: false,
} as const;

export const CALENDAR_PROBLEM_TEXT_IDS = {
  "load-failed": "lists.event.calendarsFailed",
  "none-offered": "lists.event.noCalendar",
} as const;

export const LIST_VERSION_CONFLICT_STATUS = 409;

export const LIST_VERSION_CONFLICT_CODE = "VERSION_CONFLICT";
