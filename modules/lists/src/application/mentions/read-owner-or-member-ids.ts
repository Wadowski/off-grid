// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { readFamilyMemberIds } from "../../infrastructure/mentions/read-family-member-ids.js";
import type { ListRow } from "../../types.js";

export const readOwnerOrMemberIds = (tx: ModuleTransaction, list: ListRow): Promise<string[]> => {
  if (list.familyId !== null) {
    return readFamilyMemberIds(tx, list.familyId);
  }
  return Promise.resolve(list.userId === null ? [] : [list.userId]);
};
