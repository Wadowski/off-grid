// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishNoteUpdated } from "../../events/notes/publish-note-updated.js";
import { updateNoteFlag } from "../../infrastructure/notes/update-note-flag.js";
import type { NoteFlag, NoteWriteOutcome, NoteRecord, NotesActor } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { loadVisibleNote } from "./load-visible-note.js";
import { mayOrganizeNote } from "./may-organize-note.js";

export const setNoteFlag = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  flag: NoteFlag,
  value: boolean,
): Promise<NoteWriteOutcome<NoteRecord>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteWriteOutcome<NoteRecord>> => {
    const existing = await loadVisibleNote(tx, noteId, actor.userId);
    if (existing === null) {
      return { outcome: "not-found" };
    }
    if (!(await mayOrganizeNote(tx, existing, actor.userId))) {
      return { outcome: "forbidden" };
    }
    if (existing[flag] === value) {
      return { outcome: "found", value: existing };
    }
    await updateNoteFlag(tx, noteId, flag, value);
    const note = await loadVisibleNote(tx, noteId, actor.userId);
    if (note === null) {
      return { outcome: "not-found" };
    }
    await publishNoteUpdated(tx, note);
    return { outcome: "found", value: note };
  });
