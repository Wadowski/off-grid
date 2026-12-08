// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteRow } from "../../types.js";

export const findNoteRowsInFolders = (
  tx: ModuleTransaction,
  folderIds: readonly string[],
): Promise<NoteRow[]> =>
  tx.notesNote.findMany({ where: { folderId: { in: [...folderIds] } } });
