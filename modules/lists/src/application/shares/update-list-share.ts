// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { ModuleDatabase } from "@offgrid/db";
import { publishListShareAdded } from "../../events/shares/publish-list-share-added.js";
import { findDirectoryEntries } from "../../infrastructure/shares/find-directory-entries.js";
import { toListShareRecord } from "../../infrastructure/shares/to-list-share-record.js";
import { updateListShareAccess } from "../../infrastructure/shares/update-list-share-access.js";
import type { ListShareAccess, ListsActor, ShareChangeOutcome } from "../../types.js";
import { runAsActor } from "../run-as-actor.js";
import { displayNameOf } from "./display-name-of.js";
import { loadManageableShare } from "./load-manageable-share.js";

export const updateListShare = (
  db: ModuleDatabase,
  actor: ListsActor,
  listId: string,
  sharedWithUserId: string,
  accessType: ListShareAccess,
): Promise<ShareChangeOutcome> =>
  runAsActor(db, actor, async (tx): Promise<ShareChangeOutcome> => {
    const manageable = await loadManageableShare(tx, actor, listId, sharedWithUserId, false);
    if (manageable.outcome !== "found") {
      return manageable;
    }
    const entries = await findDirectoryEntries(tx, [sharedWithUserId]);
    const displayName = displayNameOf(entries, sharedWithUserId);
    if (manageable.share.accessType === accessType) {
      return { outcome: "found", value: toListShareRecord(manageable.share, displayName) };
    }
    const row = await updateListShareAccess(tx, listId, sharedWithUserId, accessType);
    const share = toListShareRecord(row, displayName);
    await publishListShareAdded(tx, share);
    return { outcome: "found", value: share };
  });
