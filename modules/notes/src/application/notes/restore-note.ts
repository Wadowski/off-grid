// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishNoteUpdated } from "../../events/notes/publish-note-updated.js";
import { restoreNoteRow } from "../../infrastructure/notes/restore-note-row.js";
import type { NoteRecord, NotesActor, NoteWriteOutcome } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { loadNoteRecord } from "./load-note-record.js";
import { mayOrganizeNote } from "./may-organize-note.js";

export const restoreNote = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
): Promise<NoteWriteOutcome<NoteRecord>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteWriteOutcome<NoteRecord>> => {
    const existing = await loadNoteRecord(tx, noteId, actor.userId);
    if (existing === null || existing.deletedAt === null) {
      return { outcome: "not-found" };
    }
    if (!(await mayOrganizeNote(tx, existing, actor.userId))) {
      return { outcome: "forbidden" };
    }
    if (!(await restoreNoteRow(tx, noteId))) {
      return { outcome: "not-found" };
    }
    const note = await loadNoteRecord(tx, noteId, actor.userId);
    if (note === null) {
      return { outcome: "not-found" };
    }
    await publishNoteUpdated(tx, note);
    return { outcome: "found", value: note };
  });
