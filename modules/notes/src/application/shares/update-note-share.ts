// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishNoteShareAdded } from "../../events/shares/publish-note-share-added.js";
import { findDirectoryEntries } from "../../infrastructure/shares/find-directory-entries.js";
import { toNoteShareRecord } from "../../infrastructure/shares/to-note-share-record.js";
import { updateShareAccess } from "../../infrastructure/shares/update-share-access.js";
import type { NoteShareAccess, NoteShareChangeOutcome, NotesActor } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { displayNameOf } from "./display-name-of.js";
import { loadManageableShare } from "./load-manageable-share.js";

export const updateNoteShare = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  sharedWithUserId: string,
  accessType: NoteShareAccess,
): Promise<NoteShareChangeOutcome> =>
  writeAsUser(db, actor, async (tx): Promise<NoteShareChangeOutcome> => {
    const manageable = await loadManageableShare(tx, actor, noteId, sharedWithUserId, false);
    if (manageable.outcome !== "found") {
      return manageable;
    }
    const entries = await findDirectoryEntries(tx, [sharedWithUserId]);
    const displayName = displayNameOf(entries, sharedWithUserId);
    if (manageable.share.accessType === accessType) {
      return { outcome: "found", value: toNoteShareRecord(manageable.share, displayName) };
    }
    const share = toNoteShareRecord(
      await updateShareAccess(tx, noteId, sharedWithUserId, accessType),
      displayName,
    );
    await publishNoteShareAdded(tx, share);
    return { outcome: "found", value: share };
  });
