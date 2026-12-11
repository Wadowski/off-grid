// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER, SHARED_OWNER, SMART_VIEW_ALL } from "../../notes/constants.js";
import type { NoteSearchHit, NoteSearchTarget } from "../types.js";

export const toNoteSearchTarget = ({ note, viewerUserId }: NoteSearchHit): NoteSearchTarget => {
  if (note.ownerFamilyId !== null) {
    return { kind: "note", noteId: note.id, owner: note.ownerFamilyId, folder: SMART_VIEW_ALL };
  }
  if (note.ownerUserId !== null && note.ownerUserId !== viewerUserId) {
    return { kind: "note", noteId: note.id, owner: SHARED_OWNER, folder: note.ownerUserId };
  }
  return { kind: "note", noteId: note.id, owner: PERSONAL_OWNER, folder: SMART_VIEW_ALL };
};
