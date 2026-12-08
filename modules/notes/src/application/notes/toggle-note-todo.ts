// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { countChecklistItems } from "../../domain/notes/count-checklist-items.js";
import { findChecklistItems } from "../../domain/notes/find-checklist-items.js";
import { toggleChecklistItem } from "../../domain/notes/toggle-checklist-item.js";
import { publishNoteUpdated } from "../../events/notes/publish-note-updated.js";
import { findLiveNoteRow } from "../../infrastructure/notes/find-live-note-row.js";
import { toNoteRecord } from "../../infrastructure/notes/to-note-record.js";
import { updateNoteRow } from "../../infrastructure/notes/update-note-row.js";
import type { NoteRecord, NoteWriteOutcome, NotesActor, ToggleNoteTodoInput } from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { VersionConflictError } from "../errors/version-conflict-error.js";
import { loadVisibleNote } from "./load-visible-note.js";

export const toggleNoteTodo = (
  db: ModuleDatabase,
  actor: NotesActor,
  noteId: string,
  index: number,
  input: ToggleNoteTodoInput,
): Promise<NoteWriteOutcome<NoteRecord>> =>
  writeAsUser(db, actor, async (tx): Promise<NoteWriteOutcome<NoteRecord>> => {
    const existing = await loadVisibleNote(tx, noteId, actor.userId);
    if (existing === null) {
      return { outcome: "not-found" };
    }
    if (existing.access === "view") {
      return { outcome: "forbidden" };
    }
    if (existing.version !== input.expectedVersion) {
      throw new VersionConflictError(existing.version);
    }
    const item = findChecklistItems(existing.content)[index];
    if (item === undefined) {
      return { outcome: "not-found" };
    }
    if (item.checked === input.checked) {
      return { outcome: "found", value: existing };
    }
    const content = toggleChecklistItem(existing.content, index, input.checked);
    if (content === null) {
      return { outcome: "not-found" };
    }
    const row = await updateNoteRow(tx, noteId, input.expectedVersion, {
      content,
      ...countChecklistItems(content),
    });
    if (row === null) {
      const current = await findLiveNoteRow(tx, noteId);
      if (current === null) {
        return { outcome: "not-found" };
      }
      throw new VersionConflictError(current.version);
    }
    const note = toNoteRecord(row, existing.tags, existing.access);
    await publishNoteUpdated(tx, note);
    return { outcome: "found", value: note };
  });
