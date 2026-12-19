// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListShareAccess, ListShareFullRow } from "../../types.js";

export const updateListShareAccess = (
  tx: ModuleTransaction,
  listId: string,
  sharedWithUserId: string,
  accessType: ListShareAccess,
): Promise<ListShareFullRow> =>
  tx.listsListAccess.update({
    where: { listId_sharedWithUserId: { listId, sharedWithUserId } },
    data: { accessType },
  });
