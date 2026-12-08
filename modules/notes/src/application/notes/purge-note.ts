// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { publishNoteRemoved } from "../../events/notes/publish-note-removed.js";
import { deleteTrashedNoteRow } from "../../infrastructure/notes/delete-trashed-note-row.js";
import type { NotePurgeOutcome, NotesActor } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { loadNoteRecord } from "./load-note-record.js";
import { mayOrganizeNote } from "./may-organize-note.js";

export const purgeNote = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  trashedBefore?: Date,
): Promise<NotePurgeOutcome> =>
  writeAsUser(db, actor, async (tx): Promise<NotePurgeOutcome> => {
    const existing = await loadNoteRecord(tx, noteId, actor.userId);
    if (existing === null) {
      return { outcome: "not-found" };
    }
    if (!(await mayOrganizeNote(tx, existing, actor.userId))) {
      return { outcome: "forbidden" };
    }
    if (existing.deletedAt === null) {
      return { outcome: "not-trashed" };
    }
    if (!(await deleteTrashedNoteRow(tx, noteId, trashedBefore))) {
      return { outcome: "not-found" };
    }
    await publishNoteRemoved(tx, existing);
    return { outcome: "purged" };
  });
