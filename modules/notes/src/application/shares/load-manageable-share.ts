// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { canManageShare } from "../../domain/shares/can-manage-share.js";
import { findFamilyAdminFlag } from "../../infrastructure/shares/find-family-admin-flag.js";
import { findShareRow } from "../../infrastructure/shares/find-share-row.js";
import type { ManageableShareOutcome, NotesActor } from "../../types.js";
import { loadVisibleNote } from "../notes/load-visible-note.js";
import { mayShareNote } from "./may-share-note.js";

export const loadManageableShare = async (
  tx: ModuleTransaction,
  actor: NotesActor,
  noteId: string,
  sharedWithUserId: string,
  removal: boolean,
): Promise<ManageableShareOutcome> => {
  const note = await loadVisibleNote(tx, noteId, actor.userId);
  if (note === null) {
    return { outcome: "not-found" };
  }
  const isOwnerOrMember = await mayShareNote(tx, note, actor);
  const isOwnShare = actor.userId === sharedWithUserId;
  if (!isOwnerOrMember && !(removal && isOwnShare)) {
    return { outcome: "forbidden" };
  }
  const share = await findShareRow(tx, noteId, sharedWithUserId);
  if (share === null) {
    return { outcome: "not-found" };
  }
  const isFamilyAdmin =
    note.ownerFamilyId !== null &&
    (await findFamilyAdminFlag(tx, note.ownerFamilyId, actor.userId));
  const allowed = canManageShare({
    owner: note,
    actorUserId: actor.userId,
    sharedByUserId: share.sharedByUserId,
    sharedWithUserId,
    isFamilyAdmin,
    removal,
  });
  return allowed ? { outcome: "found", note, share } : { outcome: "forbidden" };
};
