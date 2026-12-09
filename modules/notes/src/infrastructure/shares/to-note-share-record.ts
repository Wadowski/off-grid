// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareAccessSchema } from "@offgrid/contracts";
import type { NoteShareFullRow, NoteShareRecord } from "../../types.js";

export const toNoteShareRecord = (
  row: NoteShareFullRow,
  sharedWithDisplayName: string,
): NoteShareRecord => ({
  noteId: row.noteId,
  ownerUserId: row.userId,
  ownerFamilyId: row.familyId,
  sharedWithUserId: row.sharedWithUserId,
  sharedWithDisplayName,
  accessType: noteShareAccessSchema.parse(row.accessType),
  sharedByUserId: row.sharedByUserId,
  version: row.version,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});
