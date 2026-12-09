// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NotesListPage, NotesListSnapshot } from "./types.js";

export const toNotesListSnapshot = (page: NotesListPage): NotesListSnapshot => ({
  items: page.items,
  total: page.total,
  nextCursor: page.nextCursor,
  status: "ready",
  isLoadingMore: false,
  loadMoreFailed: false,
});
