// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { NotesRouteContext } from "../../types.js";
import { registerCreateNoteFolder } from "./register-create-note-folder.js";
import { registerListNoteFolders } from "./register-list-note-folders.js";
import { registerMoveNoteFolder } from "./register-move-note-folder.js";
import { registerRenameNoteFolder } from "./register-rename-note-folder.js";
import { registerRestoreNoteFolder } from "./register-restore-note-folder.js";
import { registerTrashNoteFolder } from "./register-trash-note-folder.js";

export const registerNoteFoldersRoutes = (
  api: FastifyInstance,
  context: NotesRouteContext,
): void => {
  registerListNoteFolders(api, context);
  registerCreateNoteFolder(api, context);
  registerRenameNoteFolder(api, context);
  registerTrashNoteFolder(api, context);
  registerRestoreNoteFolder(api, context);
  registerMoveNoteFolder(api, context);
};
