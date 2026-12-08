// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteOwner, NoteRecord } from "../../types.js";

export const noteOwner = (note: NoteRecord): NoteOwner => ({
  ownerUserId: note.ownerUserId,
  ownerFamilyId: note.ownerFamilyId,
});
