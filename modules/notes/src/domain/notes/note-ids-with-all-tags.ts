// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteTagRow } from "../../types.js";

export const noteIdsWithAllTags = (
  rows: readonly NoteTagRow[],
  tags: readonly string[],
): string[] => {
  const tagsByNote = new Map<string, Set<string>>();
  for (const row of rows) {
    const noteTags = tagsByNote.get(row.noteId) ?? new Set<string>();
    noteTags.add(row.tag);
    tagsByNote.set(row.noteId, noteTags);
  }
  return [...tagsByNote]
    .filter(([, noteTags]) => tags.every((tag) => noteTags.has(tag)))
    .map(([noteId]) => noteId);
};
