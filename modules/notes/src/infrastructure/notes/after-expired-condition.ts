// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteTrashCursor } from "../../types.js";

export const afterExpiredCondition = (after: NoteTrashCursor) => {
  const deletedAt = new Date(after.deletedAt);
  return {
    OR: [{ deletedAt: { gt: deletedAt } }, { deletedAt, noteId: { gt: after.noteId } }],
  };
};
