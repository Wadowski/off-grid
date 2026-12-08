// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { NotesActor, NotesOutcome, NoteRecord } from "../../types.js";
import { readAsUser } from "../read-as-user.js";
import { loadVisibleNote } from "./load-visible-note.js";

export const getNote = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
): Promise<NotesOutcome<NoteRecord>> =>
  readAsUser(db, actor, async (tx): Promise<NotesOutcome<NoteRecord>> => {
    const note = await loadVisibleNote(tx, noteId, actor.userId);
    return note === null ? { outcome: "not-found" } : { outcome: "found", value: note };
  });
