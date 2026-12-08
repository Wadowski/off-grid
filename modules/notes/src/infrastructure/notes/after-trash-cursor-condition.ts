// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteTrashCursor } from "../../types.js";

export const afterTrashCursorCondition = (cursor: NoteTrashCursor) => {
  const deletedAt = new Date(cursor.deletedAt);
  return {
    OR: [{ deletedAt: { lt: deletedAt } }, { deletedAt, noteId: { gt: cursor.noteId } }],
  };
};
