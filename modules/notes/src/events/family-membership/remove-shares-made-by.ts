// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { publishNoteShareRemoved } from "../shares/publish-note-share-removed.js";
import { deleteShareRow } from "../../infrastructure/shares/delete-share-row.js";
import { findSharesMadeBy } from "../../infrastructure/shares/find-shares-made-by.js";

export const removeSharesMadeBy = async (
  tx: ModuleTransaction,
  familyId: string,
  sharedByUserId: string,
): Promise<void> => {
  for (const share of await findSharesMadeBy(tx, familyId, sharedByUserId)) {
    await deleteShareRow(tx, share.noteId, share.sharedWithUserId);
    await publishNoteShareRemoved(tx, {
      noteId: share.noteId,
      ownerUserId: null,
      ownerFamilyId: familyId,
      sharedWithUserId: share.sharedWithUserId,
      removedByUserId: null,
      reason: "sharer-left",
      sourceVersion: share.version,
    });
  }
};
