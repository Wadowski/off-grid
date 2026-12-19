// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListRow } from "../../types.js";

export const findExpiredTrashedListRows = (
  tx: ModuleTransaction,
  cutoff: Date,
  limit: number,
): Promise<ListRow[]> =>
  tx.listsList.findMany({
    where: { deletedAt: { not: null, lt: cutoff } },
    orderBy: [{ deletedAt: "asc" }, { listId: "asc" }],
    take: limit,
  });
