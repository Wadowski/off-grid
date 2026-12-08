// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteRow } from "../../types.js";

export const findLiveNotesByIds = (
  tx: ModuleTransaction,
  noteIds: readonly string[],
): Promise<NoteRow[]> =>
  tx.notesNote.findMany({ where: { noteId: { in: [...noteIds] }, deletedAt: null } });
