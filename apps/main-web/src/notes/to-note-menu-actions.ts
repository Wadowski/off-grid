// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SHARED_OWNER } from "./constants.js";
import type { NoteMenuActionId, NoteMenuInput } from "./types.js";

export const toNoteMenuActions = ({
  note,
  owner,
  readOnly,
  includeTodo,
}: NoteMenuInput): NoteMenuActionId[] => {
  if (readOnly || note.deletedAt !== null) {
    return [];
  }
  const todoActions: NoteMenuActionId[] = includeTodo ? ["todo"] : [];
  if (owner === SHARED_OWNER) {
    return todoActions;
  }
  return [
    note.pinned ? "unpin" : "pin",
    note.archived ? "unarchive" : "archive",
    "move",
    ...todoActions,
    "trash",
  ];
};
