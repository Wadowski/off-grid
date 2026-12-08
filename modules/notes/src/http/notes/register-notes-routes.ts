// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { NotesRouteContext } from "../../types.js";
import { registerNoteFoldersRoutes } from "../folders/register-note-folders-routes.js";
import { registerArchiveNote } from "./register-archive-note.js";
import { registerCreateNote } from "./register-create-note.js";
import { registerGetNote } from "./register-get-note.js";
import { registerListNotes } from "./register-list-notes.js";
import { registerMoveNote } from "./register-move-note.js";
import { registerPinNote } from "./register-pin-note.js";
import { registerUnarchiveNote } from "./register-unarchive-note.js";
import { registerUnpinNote } from "./register-unpin-note.js";
import { registerUpdateNote } from "./register-update-note.js";

export const registerNotesRoutes = (api: FastifyInstance, context: NotesRouteContext): void => {
  registerCreateNote(api, context);
  registerListNotes(api, context);
  registerGetNote(api, context);
  registerUpdateNote(api, context);
  registerPinNote(api, context);
  registerUnpinNote(api, context);
  registerArchiveNote(api, context);
  registerUnarchiveNote(api, context);
  registerMoveNote(api, context);
  registerNoteFoldersRoutes(api, context);
};
