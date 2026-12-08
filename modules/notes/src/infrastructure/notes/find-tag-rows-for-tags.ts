// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteTagRow } from "../../types.js";

export const findTagRowsForTags = (
  tx: ModuleTransaction,
  tags: readonly string[],
): Promise<NoteTagRow[]> =>
  tx.notesNoteTag.findMany({
    where: { tag: { in: [...tags] } },
    select: { noteId: true, tag: true },
  });
