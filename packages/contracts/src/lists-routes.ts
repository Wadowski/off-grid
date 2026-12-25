// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const listsRoutes = {
  lists: "/lists",
  listCounts: "/lists/counts",
  restoreList: "/lists/:id/restore",
  listShares: "/lists/:id/shares",
  listShare: "/lists/:id/shares/:sharedWithUserId",
  listShareTargets: "/lists/share-targets",
  sharedWithMeLists: "/lists/shared-with-me",
  searchLists: "/lists/search",
  listItemSuggestions: "/lists/:id/item-suggestions",
  listCalendarEvent: "/lists/:id/calendar-event",
  listMentionables: "/lists/:id/mentionables",
  list: "/lists/:id",
  listItems: "/lists/:id/items",
  listItem: "/lists/items/:itemId",
  listItemCheck: "/lists/items/:itemId/check",
  restoreListItem: "/lists/items/:itemId/restore",
} as const;
