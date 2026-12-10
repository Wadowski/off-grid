// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishNoteUpdated } from "../../events/notes/publish-note-updated.js";
import { toDueOnDate } from "../../domain/notes/to-due-on-date.js";
import { updateNoteTodo } from "../../infrastructure/notes/update-note-todo.js";
import type { NoteRecord, NoteWriteOutcome, NotesActor } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { loadVisibleNote } from "./load-visible-note.js";
import { mayOrganizeNote } from "./may-organize-note.js";

export interface NoteTodoTarget {
  readonly todo: boolean;
  readonly todoDueOn: string | null;
}

// Sets the to-do flag and its end date to the target. A note already in the target state is
// returned unchanged, so the version does not move. Sharees and people who cannot see the note
// get the same answers as for the pin flag (ADR 0062, ADR 0054 section 2).
export const writeNoteTodo = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  target: NoteTodoTarget,
): Promise<NoteWriteOutcome<NoteRecord>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteWriteOutcome<NoteRecord>> => {
    const existing = await loadVisibleNote(tx, noteId, actor.userId);
    if (existing === null) {
      return { outcome: "not-found" };
    }
    if (!(await mayOrganizeNote(tx, existing, actor))) {
      return { outcome: "forbidden" };
    }
    if (existing.todo === target.todo && existing.todoDueOn === target.todoDueOn) {
      return { outcome: "found", value: existing };
    }
    await updateNoteTodo(tx, noteId, {
      todo: target.todo,
      todoDueOn: target.todoDueOn === null ? null : toDueOnDate(target.todoDueOn),
    });
    const note = await loadVisibleNote(tx, noteId, actor.userId);
    if (note === null) {
      return { outcome: "not-found" };
    }
    await publishNoteUpdated(tx, note);
    return { outcome: "found", value: note };
  });
