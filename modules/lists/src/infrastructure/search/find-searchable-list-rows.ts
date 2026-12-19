// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListRow } from "../../types.js";
import type { toSearchableListWhere } from "./to-searchable-list-where.js";

export const findSearchableListRows = (
  tx: ModuleTransaction,
  searchableWhere: ReturnType<typeof toSearchableListWhere>,
): Promise<ListRow[]> => tx.listsList.findMany({ where: searchableWhere });
