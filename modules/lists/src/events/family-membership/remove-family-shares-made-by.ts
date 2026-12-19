// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { deleteListShareRow } from "../../infrastructure/shares/delete-list-share-row.js";
import { findFamilySharesMadeBy } from "../../infrastructure/shares/find-family-shares-made-by.js";
import { publishListShareRemoved } from "../shares/publish-list-share-removed.js";

export const removeFamilySharesMadeBy = async (
  tx: ModuleTransaction,
  familyId: string,
  sharedByUserId: string,
): Promise<void> => {
  for (const share of await findFamilySharesMadeBy(tx, familyId, sharedByUserId)) {
    await deleteListShareRow(tx, share.listId, share.sharedWithUserId);
    await publishListShareRemoved(tx, {
      listId: share.listId,
      ownerUserId: null,
      ownerFamilyId: familyId,
      sharedWithUserId: share.sharedWithUserId,
      removedByUserId: null,
      reason: "sharer-left",
      sourceVersion: share.version,
    });
  }
};
