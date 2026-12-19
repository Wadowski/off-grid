// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListRow } from "../../types.js";
import type { toSearchableListWhere } from "./to-searchable-list-where.js";

export const findListTitleMatches = (
  tx: ModuleTransaction,
  searchableWhere: ReturnType<typeof toSearchableListWhere>,
  text: string,
  take: number,
): Promise<ListRow[]> =>
  tx.listsList.findMany({
    where: {
      AND: [searchableWhere, { title: { contains: text, mode: "insensitive" } }],
    },
    orderBy: { updatedAt: "desc" },
    take,
  });
