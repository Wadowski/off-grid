// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleTransaction } from "@offgrid/db";
import { countChecklistItems } from "../../domain/notes/count-checklist-items.js";
import { deriveTags } from "../../domain/notes/derive-tags.js";
import { resolveNoteAccess } from "../../domain/notes/resolve-note-access.js";
import { publishNoteCreated } from "../../events/notes/publish-note-created.js";
import { insertNote } from "../../infrastructure/notes/insert-note.js";
import { replaceNoteTags } from "../../infrastructure/notes/replace-note-tags.js";
import { toNoteRecord } from "../../infrastructure/notes/to-note-record.js";
import type { CopyableNote, NoteOwner, NoteRecord, NotesActor } from "../../types.js";

export const copyNoteToOwner = async (
  tx: ModuleTransaction,
  actor: NotesActor,
  source: CopyableNote,
  target: NoteOwner,
  folderId: string | null,
): Promise<NoteRecord> => {
  const noteId = randomUUID();
  const tags = deriveTags(source.content);
  const row = await insertNote(tx, {
    noteId,
    ...target,
    folderId,
    title: source.title,
    content: source.content,
    color: source.color,
    pinned: source.pinned,
    archived: source.archived,
    todo: source.todo,
    todoDueOn: source.todoDueOn,
    ...countChecklistItems(source.content),
  });
  await replaceNoteTags(tx, noteId, target, tags);
  const copy = toNoteRecord(row, tags, resolveNoteAccess(target, actor.userId, null));
  await publishNoteCreated(tx, copy);
  return copy;
};
