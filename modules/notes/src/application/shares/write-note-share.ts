// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { publishNoteShareAdded } from "../../events/shares/publish-note-share-added.js";
import { insertShareRow } from "../../infrastructure/shares/insert-share-row.js";
import { findShareRow } from "../../infrastructure/shares/find-share-row.js";
import { toNoteShareRecord } from "../../infrastructure/shares/to-note-share-record.js";
import { updateShareAccess } from "../../infrastructure/shares/update-share-access.js";
import type {
  DirectoryEntry,
  NoteRecord,
  NoteShareAccess,
  NotesActor,
  ShareNoteOutcome,
} from "../../types.js";

export const writeNoteShare = async (
  tx: ModuleTransaction,
  actor: NotesActor,
  note: NoteRecord,
  target: DirectoryEntry,
  accessType: NoteShareAccess,
): Promise<ShareNoteOutcome> => {
  const existing = await findShareRow(tx, note.id, target.userId);
  if (existing !== null && existing.accessType === accessType) {
    return { outcome: "unchanged", value: toNoteShareRecord(existing, target.displayName) };
  }
  const row =
    existing === null
      ? await insertShareRow(tx, {
          noteId: note.id,
          ownerUserId: note.ownerUserId,
          ownerFamilyId: note.ownerFamilyId,
          sharedWithUserId: target.userId,
          accessType,
          sharedByUserId: actor.userId,
        })
      : await updateShareAccess(tx, note.id, target.userId, accessType);
  const share = toNoteShareRecord(row, target.displayName);
  await publishNoteShareAdded(tx, share);
  return { outcome: existing === null ? "created" : "changed", value: share };
};
