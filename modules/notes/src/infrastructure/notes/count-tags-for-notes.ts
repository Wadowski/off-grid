// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteTagCount } from "../../types.js";

export const countTagsForNotes = async (
  tx: ModuleTransaction,
  noteIds: readonly string[],
): Promise<NoteTagCount[]> => {
  const groups = await tx.notesNoteTag.groupBy({
    by: ["tag"],
    where: { noteId: { in: [...noteIds] } },
    _count: { _all: true },
  });
  return groups.map((group) => ({ tag: group.tag, count: group._count._all }));
};
