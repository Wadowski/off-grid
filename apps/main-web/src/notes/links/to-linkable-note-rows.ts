// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableNoteRow, NoteListItem } from "../types.js";

export const toLinkableNoteRows = (
  notes: readonly NoteListItem[],
  linkedIds: ReadonlySet<string>,
): LinkableNoteRow[] =>
  notes.map((note) => ({
    id: note.id,
    title: note.title,
    ownerKind: note.ownerFamilyId === null ? "personal" : "family",
    linked: linkedIds.has(note.id),
  }));
