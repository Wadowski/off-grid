// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { NoteRecord, NoteWriteOutcome, NotesActor } from "../../types.js";
import { writeNoteTodo } from "./write-note-todo.js";

// Removes the to-do flag. The end date goes with it.
export const clearNoteTodo = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
): Promise<NoteWriteOutcome<NoteRecord>> =>
  writeNoteTodo(db, actor, noteId, { todo: false, todoDueOn: null });
