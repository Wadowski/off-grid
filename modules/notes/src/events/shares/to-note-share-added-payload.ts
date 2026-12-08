// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteShareRecord } from "../../types.js";

export const toNoteShareAddedPayload = (share: NoteShareRecord) => ({
  noteId: share.noteId,
  ownerUserId: share.ownerUserId,
  ownerFamilyId: share.ownerFamilyId,
  sharedWithUserId: share.sharedWithUserId,
  sharedByUserId: share.sharedByUserId,
  accessType: share.accessType,
});
