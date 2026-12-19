// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListShareFullRow } from "../../types.js";

export const findListShareRowsOfList = (
  tx: ModuleTransaction,
  listId: string,
): Promise<ListShareFullRow[]> =>
  tx.listsListAccess.findMany({
    where: { listId },
    orderBy: [{ createdAt: "asc" }, { sharedWithUserId: "asc" }],
  });
