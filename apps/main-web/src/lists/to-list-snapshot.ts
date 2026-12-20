// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListsListPage, ListsListSnapshot } from "./types.js";

export const toListSnapshot = (page: ListsListPage): ListsListSnapshot => ({
  items: page.items,
  total: page.total,
  nextCursor: page.nextCursor,
  status: "ready",
  isLoadingMore: false,
  loadMoreFailed: false,
});
