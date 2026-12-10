// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { NotesRouteContext } from "../../types.js";
import { registerNoteFoldersRoutes } from "../folders/register-note-folders-routes.js";
import { registerNoteSharesRoutes } from "../shares/register-note-shares-routes.js";
import { registerArchiveNote } from "./register-archive-note.js";
import { registerCreateNote } from "./register-create-note.js";
import { registerGetNote } from "./register-get-note.js";
import { registerListNoteMentionables } from "./register-list-note-mentionables.js";
import { registerListNoteTags } from "./register-list-note-tags.js";
import { registerListNoteTrash } from "./register-list-note-trash.js";
import { registerListNotes } from "./register-list-notes.js";
import { registerMoveNote } from "./register-move-note.js";
import { registerPinNote } from "./register-pin-note.js";
import { registerPurgeNote } from "./register-purge-note.js";
import { registerRestoreNote } from "./register-restore-note.js";
import { registerUnarchiveNote } from "./register-unarchive-note.js";
import { registerUnpinNote } from "./register-unpin-note.js";
import { registerClearNoteTodo } from "./register-clear-note-todo.js";
import { registerSetNoteTodo } from "./register-set-note-todo.js";
import { registerToggleNoteTodo } from "./register-toggle-note-todo.js";
import { registerTrashNote } from "./register-trash-note.js";
import { registerUpdateNote } from "./register-update-note.js";

export const registerNotesRoutes = (api: FastifyInstance, context: NotesRouteContext): void => {
  registerCreateNote(api, context);
  registerListNotes(api, context);
  registerListNoteTrash(api, context);
  registerListNoteTags(api, context);
  registerGetNote(api, context);
  registerListNoteMentionables(api, context);
  registerUpdateNote(api, context);
  registerToggleNoteTodo(api, context);
  registerSetNoteTodo(api, context);
  registerClearNoteTodo(api, context);
  registerPinNote(api, context);
  registerUnpinNote(api, context);
  registerArchiveNote(api, context);
  registerUnarchiveNote(api, context);
  registerMoveNote(api, context);
  registerNoteFoldersRoutes(api, context);
  registerNoteSharesRoutes(api, context);
  registerTrashNote(api, context);
  registerRestoreNote(api, context);
  registerPurgeNote(api, context);
};
