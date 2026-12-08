// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedNotesGroup } from "../../types.js";

export const toSharedNotesGroups = (groups: readonly SharedNotesGroup[]) => ({
  groups: groups.map((group) => ({
    sharedByUserId: group.sharedByUserId,
    sharedByDisplayName: group.sharedByDisplayName,
    notes: group.notes.map((note) => ({
      id: note.id,
      title: note.title,
      excerpt: note.excerpt,
      color: note.color,
      accessType: note.accessType,
      updatedAt: note.updatedAt.toISOString(),
    })),
  })),
});
