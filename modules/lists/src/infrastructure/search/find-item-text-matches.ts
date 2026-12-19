// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListItemRow } from "../../types.js";

export const findItemTextMatches = (
  tx: ModuleTransaction,
  listIds: readonly string[],
  normalizedText: string,
  take: number,
): Promise<ListItemRow[]> =>
  tx.listsItem.findMany({
    where: {
      listId: { in: [...listIds] },
      normalizedText: { contains: normalizedText },
      deletedAt: null,
    },
    orderBy: { updatedAt: "desc" },
    take,
  });
