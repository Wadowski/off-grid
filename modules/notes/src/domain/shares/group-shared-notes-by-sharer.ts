// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedNoteEntry, SharedNotesGroup } from "../../types.js";

const byNewestFirst = (a: SharedNoteEntry, b: SharedNoteEntry): number =>
  b.updatedAt.getTime() - a.updatedAt.getTime() || a.noteId.localeCompare(b.noteId);

const byNameThenId = (a: SharedNotesGroup, b: SharedNotesGroup): number =>
  a.sharedByDisplayName.localeCompare(b.sharedByDisplayName) ||
  a.sharedByUserId.localeCompare(b.sharedByUserId);

export const groupSharedNotesBySharer = (
  entries: readonly SharedNoteEntry[],
): SharedNotesGroup[] => {
  const groups = new Map<string, SharedNotesGroup>();
  for (const entry of [...entries].sort(byNewestFirst)) {
    const group = groups.get(entry.sharedByUserId);
    const note = {
      id: entry.noteId,
      title: entry.title,
      excerpt: entry.excerpt,
      color: entry.color,
      accessType: entry.accessType,
      updatedAt: entry.updatedAt,
    };
    groups.set(entry.sharedByUserId, {
      sharedByUserId: entry.sharedByUserId,
      sharedByDisplayName: entry.sharedByDisplayName,
      notes: [...(group?.notes ?? []), note],
    });
  }
  return [...groups.values()].sort(byNameThenId);
};
