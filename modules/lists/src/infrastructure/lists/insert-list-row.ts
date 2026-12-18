// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListOwner, ListRow } from "../../types.js";

export const insertListRow = (
  tx: ModuleTransaction,
  listId: string,
  owner: ListOwner,
  title: string,
  listType: string,
): Promise<ListRow> =>
  tx.listsList.create({
    data: {
      listId,
      userId: owner.ownerUserId,
      familyId: owner.ownerFamilyId,
      title,
      listType,
    },
  });
