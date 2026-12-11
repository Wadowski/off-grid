// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EditableSharedNoteGroupRows, SharedNotesGroup } from "../types.js";

export const toEditableSharedNoteRows = (
  groups: readonly SharedNotesGroup[],
  searchText: string,
  linkedIds: ReadonlySet<string>,
): EditableSharedNoteGroupRows[] => {
  const query = searchText.trim().toLowerCase();
  return groups.flatMap((group) => {
    const rows = group.notes
      .filter(
        (note) =>
          note.accessType === "edit" && (query === "" || note.title.toLowerCase().includes(query)),
      )
      .map((note) => ({ id: note.id, title: note.title, linked: linkedIds.has(note.id) }));
    return rows.length === 0
      ? []
      : [
          {
            sharedByUserId: group.sharedByUserId,
            sharedByDisplayName: group.sharedByDisplayName,
            rows,
          },
        ];
  });
};
