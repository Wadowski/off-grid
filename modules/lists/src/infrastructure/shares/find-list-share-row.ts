// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListShareFullRow } from "../../types.js";

export const findListShareRow = (
  tx: ModuleTransaction,
  listId: string,
  sharedWithUserId: string,
): Promise<ListShareFullRow | null> =>
  tx.listsListAccess.findUnique({
    where: { listId_sharedWithUserId: { listId, sharedWithUserId } },
  });
