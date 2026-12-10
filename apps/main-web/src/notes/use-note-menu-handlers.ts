// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { archiveNote } from "./archive-note.js";
import { pinNote } from "./pin-note.js";
import { toOwnerScope } from "./to-owner-scope.js";
import { unarchiveNote } from "./unarchive-note.js";
import { unpinNote } from "./unpin-note.js";
import { useNoteAction } from "./use-note-action.js";
import type {
  NoteActionSuccessTextId,
  NoteMenuHandlers,
  NoteOwner,
  UseNoteMenuHandlersInput,
} from "./types.js";

export const useNoteMenuHandlers = ({
  noteId,
  owner,
  pinned,
  archived,
  onDone,
}: UseNoteMenuHandlersInput): NoteMenuHandlers => {
  const action = useNoteAction();
  const familyId = toOwnerScope(owner).familyId;

  const runThenDone =
    (run: () => Promise<unknown>, successTextId: NoteActionSuccessTextId) => async () => {
      const result = await action.run({ action: run, successTextId });
      if (result !== null) {
        onDone();
      }
    };
  const pinHandlers: NoteMenuHandlers = pinned
    ? { unpin: runThenDone(() => unpinNote(noteId, familyId), "notes.actions.unpinned") }
    : { pin: runThenDone(() => pinNote(noteId, familyId), "notes.actions.pinned") };
  const archiveHandlers: NoteMenuHandlers = archived
    ? { unarchive: runThenDone(() => unarchiveNote(noteId, familyId), "notes.actions.unarchived") }
    : { archive: runThenDone(() => archiveNote(noteId, familyId), "notes.actions.archived") };
  return { ...pinHandlers, ...archiveHandlers };
};
