// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListItemRow } from "../../types.js";

export const findLiveListItemRows = (
  tx: ModuleTransaction,
  listId: string,
): Promise<ListItemRow[]> =>
  tx.listsItem.findMany({
    where: { listId, deletedAt: null },
    orderBy: { position: "asc" },
  });
