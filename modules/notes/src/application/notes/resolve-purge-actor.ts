// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { NoteRow, NotesActor } from "../../types.js";
import { resolveFamilyPurgeActor } from "./resolve-family-purge-actor.js";

export const resolvePurgeActor = async (
  db: ModuleDatabase,
  note: NoteRow,
): Promise<NotesActor | null> => {
  if (note.userId !== null) {
    return { userId: note.userId, familyId: null };
  }
  return resolveFamilyPurgeActor(db, note);
};
