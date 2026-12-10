// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { NoteRecord, NoteWriteOutcome, NotesActor } from "../../types.js";
import { writeNoteTodo } from "./write-note-todo.js";

export const setNoteTodo = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  dueOn: string | null,
): Promise<NoteWriteOutcome<NoteRecord>> =>
  writeNoteTodo(db, actor, noteId, { todo: true, todoDueOn: dueOn });
