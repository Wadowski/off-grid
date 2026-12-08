// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { NoteRow } from "../../types.js";

export const findLiveNoteRow = (tx: ModuleTransaction, noteId: string): Promise<NoteRow | null> =>
  tx.notesNote.findFirst({ where: { noteId, deletedAt: null } });
