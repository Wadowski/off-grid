// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type {
  NoteEditorData,
  NoteMenuActionId,
  NoteViewOption,
  NotesListSnapshot,
  NotesListSortValue,
  OwnerCollections,
  OwnerTags,
} from "./types.js";

export const PERSONAL_OWNER = "personal";
export const SHARED_OWNER = "shared";
export const TODO_OWNER = "todo";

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
  counts: { all: 0, pinned: 0, archived: 0, todo: 0 },
  trashCount: 0,
};

export const EMPTY_OWNER_TAGS: OwnerTags = { status: "loading", tags: [] };

export const NOTES_LIST_PAGE_SIZE = 50;

export const LINKABLE_NOTES_PAGE_SIZE = 25;

export const LINKABLE_NOTES_SEARCH_DEBOUNCE_MS = 250;

export const TODO_LIST_PAGE_SIZE = 50;

export const NOTES_LIST_FILTER_DEBOUNCE_MS = 250;

export const NOTES_LIST_SORT_PREFERENCE_KEY = "offgrid.notes.listSortPreference";

export const DEFAULT_NOTES_LIST_SORT = "updated";

const NOTES_LIST_SORT_VALUES: readonly NotesListSortValue[] = ["updated", "created", "title"];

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

export const SHARED_REFRESH_INTERVAL_MS = 30_000;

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

export const NOTE_AUTOSAVE_DEBOUNCE_MS = 1000;

export const NOTE_CONFLICT_STATUS = 409;

export const NOTE_CONFLICT_CODE = "VERSION_CONFLICT";

export const NOTE_FORMAT_MARKERS = {
  bold: "**",
  italic: "*",
  heading: "# ",
  taskList: "- [ ] ",
  codeFence: "```",
  linkTemplate: "[link](https://)",
  linkTemplateLabel: "link",
  linkTemplateUrl: "https://",
} as const;

export const NOTE_ALLOWED_LINK_PROTOCOLS: readonly string[] = ["http:", "https:", "mailto:"];

export const EMPTY_NOTE_EDITOR_DATA: NoteEditorData = {
  loadStatus: "loading",
  note: null,
  saved: null,
  draft: { title: "", content: "" },
  inFlight: false,
  failed: false,
  conflict: false,
};

export const CHECKLIST_ITEM_PATTERN = /^\s*[-*+]\s+\[( |x|X)\](\s|$)/;

export const CHECKLIST_MARKER_PATTERN = /^(\s*[-*+]\s+\[)( |x|X)(?=\])/;

export const MENTION_QUERY_MAX_LENGTH = 50;

export const MENTIONABLES_STALE_MS = 60_000;

export const NOTE_MENU_ACTION_META: Record<
  NoteMenuActionId,
  { readonly textId: ParseKeys; readonly icon: string; readonly tone: "default" | "danger" }
> = {
  pin: { textId: "notes.actions.menu.pin", icon: "push_pin", tone: "default" },
  unpin: { textId: "notes.actions.menu.unpin", icon: "push_pin", tone: "default" },
  archive: { textId: "notes.actions.menu.archive", icon: "archive", tone: "default" },
  unarchive: { textId: "notes.actions.menu.unarchive", icon: "unarchive", tone: "default" },
  move: { textId: "notes.actions.menu.move", icon: "drive_file_move", tone: "default" },
  todo: { textId: "notes.actions.menu.todo", icon: "flag", tone: "default" },
  "set-time": { textId: "notes.actions.menu.setTime", icon: "event", tone: "default" },
  trash: { textId: "notes.actions.menu.trash", icon: "delete", tone: "danger" },
};
