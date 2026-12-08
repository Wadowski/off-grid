// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteRow } from "../../types.js";

export const findNoteListRows = (
  tx: ModuleTransaction,
  where: object,
  orderBy: object[],
  take: number,
): Promise<NoteRow[]> => tx.notesNote.findMany({ where, orderBy, take });
