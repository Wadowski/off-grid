// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ListShareFullRow, NewListShareInput } from "../../types.js";

export const insertListShareRow = (
  tx: ModuleTransaction,
  input: NewListShareInput,
): Promise<ListShareFullRow> =>
  tx.listsListAccess.create({
    data: {
      listId: input.listId,
      sharedWithUserId: input.sharedWithUserId,
      accessType: input.accessType,
      sharedByUserId: input.sharedByUserId,
      familyId: input.ownerFamilyId,
      userId: input.ownerUserId,
    },
  });
