// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListItemStatusRow } from "../../types.js";

export const findListItemStatus = (
  tx: ModuleTransaction,
  listType: string,
  status: string,
): Promise<ListItemStatusRow | null> =>
  tx.listsItemStatus.findUnique({
    where: { listType_status: { listType, status } },
  });

// The open or done value of a list type: the first status of that kind in sort order.
export const findDefaultListItemStatus = (
  tx: ModuleTransaction,
  listType: string,
  isDone: boolean,
): Promise<ListItemStatusRow | null> =>
  tx.listsItemStatus.findFirst({
    where: { listType, isDone },
    orderBy: { sortOrder: "asc" },
  });
