// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withFamilyContext, type ModuleTransaction } from "@offgrid/db";
import { findDirectoryEntries } from "../../infrastructure/shares/find-directory-entries.js";
import { hasFamilyMembership } from "../../infrastructure/notes/has-family-membership.js";
import type { DirectoryEntry, NoteRecord, NotesActor } from "../../types.js";

const isMemberOfOwningFamily = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  targetUserId: string,
): Promise<boolean> => {
  if (note.ownerFamilyId === null) {
    return false;
  }
  await withFamilyContext(tx, note.ownerFamilyId);
  return hasFamilyMembership(tx, note.ownerFamilyId, targetUserId);
};

export const findShareTarget = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  actor: NotesActor,
  targetUserId: string,
): Promise<DirectoryEntry | null> => {
  if (targetUserId === actor.userId || targetUserId === note.ownerUserId) {
    return null;
  }
  const [entry] = await findDirectoryEntries(tx, [targetUserId]);
  if (entry === undefined || (await isMemberOfOwningFamily(tx, note, targetUserId))) {
    return null;
  }
  return entry;
};
