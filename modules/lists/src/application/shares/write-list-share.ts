// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleTransaction } from "@offgrid/db";
import { publishListShareAdded } from "../../events/shares/publish-list-share-added.js";
import { findListShareRow } from "../../infrastructure/shares/find-list-share-row.js";
import { insertListShareRow } from "../../infrastructure/shares/insert-list-share-row.js";
import { toListShareRecord } from "../../infrastructure/shares/to-list-share-record.js";
import { updateListShareAccess } from "../../infrastructure/shares/update-list-share-access.js";
import type {
  DirectoryEntry,
  ListRow,
  ListShareAccess,
  ListsActor,
  ShareListOutcome,
} from "../../types.js";

export const writeListShare = async (
  tx: ModuleTransaction,
  actor: ListsActor,
  list: ListRow,
  target: DirectoryEntry,
  accessType: ListShareAccess,
): Promise<ShareListOutcome> => {
  const existing = await findListShareRow(tx, list.listId, target.userId);
  if (existing !== null && existing.accessType === accessType) {
    return {
      outcome: "unchanged",
      value: toListShareRecord(existing, target.displayName),
    };
  }
  const row =
    existing === null
      ? await insertListShareRow(tx, {
          listId: list.listId,
          ownerUserId: list.userId,
          ownerFamilyId: list.familyId,
          sharedWithUserId: target.userId,
          accessType,
          sharedByUserId: actor.userId,
        })
      : await updateListShareAccess(tx, list.listId, target.userId, accessType);
  const share = toListShareRecord(row, target.displayName);
  await publishListShareAdded(tx, share);
  return { outcome: existing === null ? "created" : "changed", value: share };
};
