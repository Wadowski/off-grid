// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteAccess, NoteOwner } from "../../types.js";

export const resolveNoteAccess = (
  owner: NoteOwner,
  userId: string,
  shareAccess: NoteAccess | null,
): NoteAccess => {
  if (owner.ownerUserId === userId) {
    return "manage";
  }
  if (shareAccess !== null) {
    return shareAccess;
  }
  return owner.ownerFamilyId === null ? "view" : "edit";
};
