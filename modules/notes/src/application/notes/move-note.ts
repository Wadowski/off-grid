// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { canMoveNote } from "../../domain/notes/can-move-note.js";
import { isSameOwner } from "../../domain/notes/is-same-owner.js";
import { noteOwner } from "../../domain/notes/note-owner.js";
import { ownerForScope } from "../../domain/notes/owner-for-scope.js";
import type { MoveNoteInput, NoteFolderOutcome, NoteMoveValue, NotesActor } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { loadVisibleNote } from "./load-visible-note.js";
import { moveNoteAcrossOwners } from "./move-note-across-owners.js";
import { moveNoteWithinOwner } from "./move-note-within-owner.js";

export const moveNote = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  input: MoveNoteInput,
): Promise<NoteFolderOutcome<NoteMoveValue>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteFolderOutcome<NoteMoveValue>> => {
    const note = await loadVisibleNote(tx, noteId, actor.userId);
    if (note === null) {
      return { outcome: "not-found" };
    }
    if (!canMoveNote(note.access, note.ownerFamilyId)) {
      return { outcome: "forbidden" };
    }
    const target = input.scope === undefined ? noteOwner(note) : ownerForScope(input.scope, actor);
    if (target === null) {
      return { outcome: "no-family" };
    }
    if (isSameOwner(target, note)) {
      return moveNoteWithinOwner(tx, note, input.folderId);
    }
    return moveNoteAcrossOwners(tx, actor, note, target, input.folderId);
  });

