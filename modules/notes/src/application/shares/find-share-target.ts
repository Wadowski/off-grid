// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findDirectoryEntries } from "../../infrastructure/shares/find-directory-entries.js";
import { isMemberOfOwningFamily } from "./is-member-of-owning-family.js";
import type { DirectoryEntry, NoteRecord, NotesActor } from "../../types.js";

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
