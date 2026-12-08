// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { canOrganizeNote } from "../../domain/notes/can-organize-note.js";
import { hasFamilyMembership } from "../../infrastructure/notes/has-family-membership.js";
import type { NoteRecord } from "../../types.js";

export const mayOrganizeNote = async (
  tx: ModuleTransaction,
  note: NoteRecord,
  userId: string,
): Promise<boolean> => {
  const isFamilyMember =
    note.ownerFamilyId === null ? false : await hasFamilyMembership(tx, note.ownerFamilyId, userId);
  return canOrganizeNote(note, userId, isFamilyMember);
};
