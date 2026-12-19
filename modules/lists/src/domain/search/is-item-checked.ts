// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemStatusRow } from "../../types.js";

export const isItemChecked = (
  statuses: readonly ListItemStatusRow[],
  listType: string,
  status: string,
): boolean =>
  statuses.some(
    (row) => row.listType === listType && row.status === status && row.isDone,
  );
