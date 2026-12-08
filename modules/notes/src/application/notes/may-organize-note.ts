// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { canOrganizeNote } from "../../domain/notes/can-organize-note.js";
import { hasFamilyMembership } from "../../infrastructure/notes/has-family-membership.js";
import type { NoteRecord, NotesActor } from "../../types.js";

const isFamilyMemberFor = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  actor: NotesActor,
): Promise<boolean> => {
  if (note.ownerFamilyId === null) {
    return false;
  }
  if (actor.familyId === note.ownerFamilyId) {
    return true;
  }
  return hasFamilyMembership(tx, note.ownerFamilyId, actor.userId);
};

export const mayOrganizeNote = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  actor: NotesActor,
): Promise<boolean> =>
  canOrganizeNote(note, actor.userId, await isFamilyMemberFor(tx, note, actor));
