// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { countChecklistItems } from "../../domain/notes/count-checklist-items.js";
import { deriveTags } from "../../domain/notes/derive-tags.js";
import { publishNoteUpdated } from "../../events/notes/publish-note-updated.js";
import { findLiveNoteRow } from "../../infrastructure/notes/find-live-note-row.js";
import { replaceNoteTags } from "../../infrastructure/notes/replace-note-tags.js";
import { toNoteRecord } from "../../infrastructure/notes/to-note-record.js";
import { updateNoteRow } from "../../infrastructure/notes/update-note-row.js";
import type { NoteWriteOutcome, NotesActor, UpdateNoteInput, NoteRecord } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { VersionConflictError } from "../errors/version-conflict-error.js";
import { loadVisibleNote } from "./load-visible-note.js";
import { syncNoteMentions } from "./sync-note-mentions.js";

export const updateNote = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  input: UpdateNoteInput,
): Promise<NoteWriteOutcome<NoteRecord>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteWriteOutcome<NoteRecord>> => {
    const existing = await loadVisibleNote(tx, noteId, actor.userId);
    if (existing === null) {
      return { outcome: "not-found" };
    }
    if (existing.access === "view") {
      return { outcome: "forbidden" };
    }
    const row = await updateNoteRow(tx, noteId, input.expectedVersion, {
      title: input.title,
      content: input.content,
      color: input.color,
      ...(input.content === undefined ? {} : countChecklistItems(input.content)),
    });
    if (row === null) {
      const current = await findLiveNoteRow(tx, noteId);
      if (current === null) {
        return { outcome: "not-found" };
      }
      throw new VersionConflictError(current.version);
    }
    const owner = { ownerUserId: row.userId, ownerFamilyId: row.familyId };
    const tags = input.content === undefined ? existing.tags : deriveTags(input.content);
    if (input.content !== undefined) {
      await replaceNoteTags(tx, noteId, owner, tags);
    }
    const note = toNoteRecord(row, tags, existing.access);
    await publishNoteUpdated(tx, note);
    if (input.content !== undefined) {
      await syncNoteMentions(tx, actor, note, input.content);
    }
    return { outcome: "found", value: note };
  });
