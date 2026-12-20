// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionCandidate } from "@offgrid/mentions";
import type { ListItemStats, ListRow, ListSummaryRecord } from "../../types.js";
import { toListRecord } from "./to-list-record.js";

export const toListSummaryRecord = (
  row: ListRow,
  stats: ReadonlyMap<string, ListItemStats>,
  mentions: readonly MentionCandidate[],
): ListSummaryRecord => ({
  ...toListRecord(row, mentions),
  itemCount: stats.get(row.listId)?.itemCount ?? 0,
  checkedCount: stats.get(row.listId)?.checkedCount ?? 0,
  sharedWithCount: stats.get(row.listId)?.sharedWithCount ?? 0,
});
