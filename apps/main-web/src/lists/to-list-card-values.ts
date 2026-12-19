// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCardValues, ListSummary } from "./types.js";

export const toListCardValues = (item: ListSummary): ListCardValues => ({
  updatedAt: new Date(item.updatedAt),
  progress: item.itemCount > 0 ? { done: item.checkedCount, total: item.itemCount } : null,
  shared: item.sharedWithCount > 0,
});
