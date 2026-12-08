// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteRecord } from "../../types.js";

export const toNoteRemovedPayload = (note: NoteRecord) => ({
  noteId: note.id,
  ownerUserId: note.ownerUserId,
  ownerFamilyId: note.ownerFamilyId,
  version: note.version + 1,
});
