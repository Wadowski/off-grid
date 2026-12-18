// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListListQuery } from "../../types.js";
import { toListWhere } from "./to-list-where.js";

export const countListRows = (tx: ModuleTransaction, query: ListListQuery): Promise<number> =>
  tx.listsList.count({ where: toListWhere(query) });
