// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteShareFullRow } from "../../types.js";

export const findSharesMadeBy = (
  tx: ModuleTransaction,
  familyId: string,
  sharedByUserId: string,
): Promise<NoteShareFullRow[]> =>
  tx.notesNoteShare.findMany({
    where: { familyId, sharedByUserId },
    orderBy: [{ noteId: "asc" }, { sharedWithUserId: "asc" }],
  });
