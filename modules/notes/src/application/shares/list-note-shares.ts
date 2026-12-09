// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { findDirectoryEntries } from "../../infrastructure/shares/find-directory-entries.js";
import { findShareRowsOfNote } from "../../infrastructure/shares/find-share-rows-of-note.js";
import { toNoteShareRecord } from "../../infrastructure/shares/to-note-share-record.js";
import type { NoteShareRecord, NotesActor, NotesOutcome } from "../../types.js";
import { loadVisibleNote } from "../notes/load-visible-note.js";
import { readAsUser } from "../read-as-user.js";
import { displayNameOf } from "./display-name-of.js";

export const listNoteShares = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
): Promise<NotesOutcome<readonly NoteShareRecord[]>> =>
  readAsUser(db, actor, async (tx): Promise<NotesOutcome<readonly NoteShareRecord[]>> => {
    const note = await loadVisibleNote(tx, noteId, actor.userId);
    if (note === null) {
      return { outcome: "not-found" };
    }
    const rows = await findShareRowsOfNote(tx, noteId);
    const entries = await findDirectoryEntries(
      tx,
      rows.map((row) => row.sharedWithUserId),
    );
    const shares = rows.map((row) =>
      toNoteShareRecord(row, displayNameOf(entries, row.sharedWithUserId)),
    );
    return { outcome: "found", value: shares };
  });
