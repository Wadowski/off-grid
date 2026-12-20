// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListSummaryRecord } from "../../types.js";
import { toList } from "./to-list.js";

export const toListSummary = (list: ListSummaryRecord) => ({
  ...toList(list),
  itemCount: list.itemCount,
  checkedCount: list.checkedCount,
  sharedWithCount: list.sharedWithCount,
});
