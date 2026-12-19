// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleTransaction } from "@offgrid/db";
import { canManageShare } from "../../domain/shares/can-manage-share.js";
import { canShareList } from "../../domain/shares/can-share-list.js";
import { findFamilyAdminFlag } from "../../infrastructure/shares/find-family-admin-flag.js";
import { findListShareRow } from "../../infrastructure/shares/find-list-share-row.js";
import { findListRow } from "../../infrastructure/lists/find-list-row.js";
import type { ListsActor, ManageableListShareOutcome } from "../../types.js";
import { loadListAccess } from "../access/load-list-access.js";

export const loadManageableShare = async (
  tx: ModuleTransaction,
  actor: ListsActor,
  listId: string,
  sharedWithUserId: string,
  removal: boolean,
): Promise<ManageableListShareOutcome> => {
  const list = await findListRow(tx, listId);
  if (list === null || list.deletedAt !== null) {
    return { outcome: "not-found" };
  }
  const level = await loadListAccess(tx, list, actor.userId);
  if (level === null) {
    return { outcome: "not-found" };
  }
  const isOwnShare = actor.userId === sharedWithUserId;
  if (!canShareList(level) && !(removal && isOwnShare)) {
    return { outcome: "forbidden" };
  }
  const share = await findListShareRow(tx, listId, sharedWithUserId);
  if (share === null) {
    return { outcome: "not-found" };
  }
  const isFamilyAdmin =
    list.familyId !== null && (await findFamilyAdminFlag(tx, list.familyId, actor.userId));
  const allowed = canManageShare({
    owner: { ownerUserId: list.userId, ownerFamilyId: list.familyId },
    actorUserId: actor.userId,
    sharedByUserId: share.sharedByUserId,
    sharedWithUserId,
    isFamilyAdmin,
    removal,
  });
  return allowed ? { outcome: "found", list, share } : { outcome: "forbidden" };
};
