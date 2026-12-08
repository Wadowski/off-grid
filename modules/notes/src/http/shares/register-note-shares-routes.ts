// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { NotesRouteContext } from "../../types.js";
import { registerListNoteShares } from "./register-list-note-shares.js";
import { registerListShareTargets } from "./register-list-share-targets.js";
import { registerListSharedWithMe } from "./register-list-shared-with-me.js";
import { registerRemoveNoteShare } from "./register-remove-note-share.js";
import { registerShareNote } from "./register-share-note.js";
import { registerUpdateNoteShare } from "./register-update-note-share.js";

export const registerNoteSharesRoutes = (
  api: FastifyInstance,
  context: NotesRouteContext,
): void => {
  registerListSharedWithMe(api, context);
  registerListShareTargets(api, context);
  registerListNoteShares(api, context);
  registerShareNote(api, context);
  registerUpdateNoteShare(api, context);
  registerRemoveNoteShare(api, context);
};
