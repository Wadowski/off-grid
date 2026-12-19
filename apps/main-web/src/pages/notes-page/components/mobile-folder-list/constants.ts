// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const mobileFolderListHeaderLabels = { back: "notes.mobile.backToFolders" } as const;

export const mobileFolderListHeaderTestIds = {
  header: "folder-list-header",
  back: "folder-list-back",
} as const;

export const mobileFolderListAccessoryLabels = {
  count: "notes.mobile.notesCount",
  compose: "notes.mobile.compose",
} as const;

export const mobileFolderListAccessoryTestIds = {
  bar: "list-accessory-bar",
  count: "list-note-count",
  compose: "list-compose",
} as const;

export const mobileFolderListStatusLabels = {
  loadFailed: "notes.mobile.loadFailed",
  retry: "notes.rail.retry",
  empty: "notes.list.empty",
} as const;

export const mobileFolderListStatusTestIds = {
  skeleton: "folder-list-skeleton",
  error: "folder-list-error",
  retry: "folder-list-retry",
  empty: "folder-list-empty",
} as const;

export const mobileFolderListSearchLabels = {
  searchLabel: "notes.mobile.searchFolders",
  clear: "notes.mobile.clearSearch",
} as const;

export const mobileFolderListSearchTestIds = {
  input: "note-search-input",
  clear: "note-search-clear",
} as const;

export const mobileFolderListSortLabels = { sortLabel: "notes.mobile.sortLabel" } as const;

export const mobileFolderListSortTestIds = {
  trigger: "notes-sort-trigger",
  menu: "notes-sort-menu",
  optionPrefix: "sort-option",
} as const;

export const mobileFolderListFiltersSheetLabels = {
  title: "notes.mobile.filtersTitle",
  openTodosOnly: "notes.mobile.openTodosOnly",
  reset: "notes.mobile.filtersReset",
  apply: "notes.mobile.filtersApply",
} as const;

export const mobileFolderListFiltersSheetTestIds = {
  sheet: "notes-filters-sheet",
  openTodos: "filter-open-todos",
  reset: "filters-reset",
  apply: "filters-apply",
} as const;

export const mobileFolderListTagPillsTestIds = {
  testId: "note-tag-pills",
  pillTestIdPrefix: "note-tag-pill",
} as const;
