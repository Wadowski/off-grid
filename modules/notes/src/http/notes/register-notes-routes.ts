// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { NotesRouteContext } from "../../types.js";
import { registerCreateNote } from "./register-create-note.js";
import { registerGetNote } from "./register-get-note.js";
import { registerListNotes } from "./register-list-notes.js";
import { registerUpdateNote } from "./register-update-note.js";

export const registerNotesRoutes = (api: FastifyInstance, context: NotesRouteContext): void => {
  registerCreateNote(api, context);
  registerListNotes(api, context);
  registerGetNote(api, context);
  registerUpdateNote(api, context);
};
