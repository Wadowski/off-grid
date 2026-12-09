// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteShareRemoval } from "../../types.js";

export const toNoteShareRemovedPayload = (removal: NoteShareRemoval) => ({
  noteId: removal.noteId,
  ownerUserId: removal.ownerUserId,
  ownerFamilyId: removal.ownerFamilyId,
  sharedWithUserId: removal.sharedWithUserId,
  removedByUserId: removal.removedByUserId,
  reason: removal.reason,
});
