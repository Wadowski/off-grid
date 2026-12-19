// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListRow } from "../../types.js";

export const findLiveListsByIds = (
  tx: ModuleTransaction,
  listIds: readonly string[],
): Promise<ListRow[]> =>
  tx.listsList.findMany({ where: { listId: { in: [...listIds] }, deletedAt: null } });
