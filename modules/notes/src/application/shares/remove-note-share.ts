// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishNoteShareRemoved } from "../../events/shares/publish-note-share-removed.js";
import { deleteShareRow } from "../../infrastructure/shares/delete-share-row.js";
import type { NoteShareRemovalOutcome, NotesActor } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { loadManageableShare } from "./load-manageable-share.js";

export const removeNoteShare = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  sharedWithUserId: string,
): Promise<NoteShareRemovalOutcome> =>
  writeAsUser(db, actor, async (tx): Promise<NoteShareRemovalOutcome> => {
    const manageable = await loadManageableShare(tx, actor, noteId, sharedWithUserId, true);
    if (manageable.outcome !== "found") {
      return manageable;
    }
    if (!(await deleteShareRow(tx, noteId, sharedWithUserId))) {
      return { outcome: "not-found" };
    }
    await publishNoteShareRemoved(tx, {
      noteId,
      ownerUserId: manageable.note.ownerUserId,
      ownerFamilyId: manageable.note.ownerFamilyId,
      sharedWithUserId,
      removedByUserId: actor.userId,
      reason: actor.userId === sharedWithUserId ? "left" : "removed",
      sourceVersion: manageable.share.version,
    });
    return { outcome: "removed" };
  });
