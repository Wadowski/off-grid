// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteFolderListQuerySchema, noteFolderListSchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { NO_FAMILY_MESSAGE } from "../../constants.js";
import { listNoteFolders } from "../../application/folders/list-note-folders.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { toNoteFolder } from "./to-note-folder.js";

export const registerListNoteFolders = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.get(
    "/note-folders",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = noteFolderListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const outcome = await listNoteFolders(
        context.db,
        toActor(context, request, userId),
        query.data,
      );
      if (outcome.outcome === "no-family") {
        return sendError(reply, 400, "VALIDATION_FAILED", NO_FAMILY_MESSAGE);
      }
      return reply.send(noteFolderListSchema.parse({ items: outcome.value.map(toNoteFolder) }));
    }),
  );
};
