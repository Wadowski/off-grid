// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { ModuleDatabase } from "@offgrid/db";
import { countChecklistItems } from "../../domain/notes/count-checklist-items.js";
import { deriveTags } from "../../domain/notes/derive-tags.js";
import { resolveNoteAccess } from "../../domain/notes/resolve-note-access.js";
import { insertNote } from "../../infrastructure/notes/insert-note.js";
import { replaceNoteTags } from "../../infrastructure/notes/replace-note-tags.js";
import { toNoteRecord } from "../../infrastructure/notes/to-note-record.js";
import { publishNoteCreated } from "../../events/notes/publish-note-created.js";
import type {
  CreateNoteInput,
  NoteOwner,
  NotesActor,
  NotesOutcome,
  NoteRecord,
} from "../../types.js";
import { writeAsUser } from "../write-as-user.js";
import { folderBelongsToOwner } from "./folder-belongs-to-owner.js";
import { syncNoteMentions } from "./sync-note-mentions.js";

export const createNote = (
  db: ModuleDatabase,
  actor: NotesActor,
  owner: NoteOwner,
  input: CreateNoteInput,
): Promise<NotesOutcome<NoteRecord>> =>
  writeAsUser(db, actor, async (tx): Promise<NotesOutcome<NoteRecord>> => {
    if (input.folderId !== null && !(await folderBelongsToOwner(tx, input.folderId, owner))) {
      return { outcome: "not-found" };
    }
    const noteId = randomUUID();
    const tags = deriveTags(input.content);
    const row = await insertNote(tx, {
      noteId,
      ...owner,
      folderId: input.folderId,
      title: input.title,
      content: input.content,
      color: input.color,
      ...countChecklistItems(input.content),
    });
    await replaceNoteTags(tx, noteId, owner, tags);
    const note = toNoteRecord(row, tags, resolveNoteAccess(owner, actor.userId, null));
    await publishNoteCreated(tx, note);
    await syncNoteMentions(tx, actor, note, input.content);
    return { outcome: "found", value: note };
  });
