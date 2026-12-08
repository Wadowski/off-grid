// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteTrashCursor } from "../../types.js";

export const toNoteTrashCursor = (deletedAt: Date, noteId: string): NoteTrashCursor => ({
  deletedAt: deletedAt.toISOString(),
  noteId,
});
