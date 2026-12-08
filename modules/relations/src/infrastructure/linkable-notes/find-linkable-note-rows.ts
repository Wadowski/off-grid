// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableNoteRow } from "../../types.js";

export const findLinkableNoteRows = (
  tx: ModuleTransaction,
  noteIds: readonly string[],
): Promise<LinkableNoteRow[]> =>
  tx.relationsLinkableNote.findMany({
    where: { noteId: { in: [...noteIds] } },
    select: {
      noteId: true,
      familyId: true,
      userId: true,
      title: true,
      folderId: true,
      deletedAt: true,
    },
  });
