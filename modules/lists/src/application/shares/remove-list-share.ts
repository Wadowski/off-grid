// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleDatabase } from "@offgrid/db";
import { publishListShareRemoved } from "../../events/shares/publish-list-share-removed.js";
import { deleteListShareRow } from "../../infrastructure/shares/delete-list-share-row.js";
import type { ListsActor, ShareRemovalOutcome } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { loadManageableShare } from "./load-manageable-share.js";

export const removeListShare = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
  sharedWithUserId: string,
): Promise<ShareRemovalOutcome> =>
  runAsActor(db, actor, async (tx): Promise<ShareRemovalOutcome> => {
    const manageable = await loadManageableShare(tx, actor, listId, sharedWithUserId, true);
    if (manageable.outcome !== "found") {
      return manageable;
    }
    if (!(await deleteListShareRow(tx, listId, sharedWithUserId))) {
      return { outcome: "not-found" };
    }
    await publishListShareRemoved(tx, {
      listId,
      ownerUserId: manageable.list.userId,
      ownerFamilyId: manageable.list.familyId,
      sharedWithUserId,
      removedByUserId: actor.userId,
      reason: actor.userId === sharedWithUserId ? "left" : "removed",
      sourceVersion: manageable.share.version,
    });
    return { outcome: "removed" };
  });
