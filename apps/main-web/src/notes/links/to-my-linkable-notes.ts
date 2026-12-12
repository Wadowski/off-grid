// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem } from "../types.js";

// "My notes" are the caller's own personal notes and the notes of the active
// family. Notes shared with the caller are left out: they have their own section.
export const toMyLinkableNotes = (
  notes: readonly NoteListItem[],
  userId: string,
  familyId: string | undefined,
): NoteListItem[] =>
  notes.filter((note) =>
    note.ownerFamilyId === null
      ? note.ownerUserId === userId
      : familyId !== undefined && note.ownerFamilyId === familyId,
  );
