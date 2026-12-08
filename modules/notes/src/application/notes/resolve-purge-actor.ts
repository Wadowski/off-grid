// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { withNotesTrashPurgeContext } from "@offgrid/db";
import { findActingFamilyMember } from "../../infrastructure/notes/find-acting-family-member.js";
import type { NoteRow, NotesActor } from "../../types.js";

export const resolvePurgeActor = (db: ModuleDatabase, note: NoteRow): Promise<NotesActor | null> =>
  note.userId !== null
    ? Promise.resolve({ userId: note.userId, familyId: null })
    : resolveFamilyPurgeActor(db, note);

const resolveFamilyPurgeActor = async (
  db: ModuleDatabase,
  note: NoteRow,
): Promise<NotesActor | null> => {
  if (note.familyId === null) {
    return null;
  }
  const familyId = note.familyId;
  const userId = await db.$transaction(async (tx) => {
    await withNotesTrashPurgeContext(tx);
    return findActingFamilyMember(tx, familyId);
  });
  return userId === null ? null : { userId, familyId };
};
