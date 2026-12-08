// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteTagCountListSchema, noteTagListQuerySchema } from "@offgrid/contracts";
import { sendError, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listNoteTags } from "../../application/notes/list-note-tags.js";
import { NO_FAMILY_MESSAGE } from "../../constants.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";

export const registerListNoteTags = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.get(
    "/notes/tags",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = noteTagListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const outcome = await listNoteTags(context.db, toActor(context, request, userId), query.data);
      if (outcome.outcome === "no-family") {
        return sendError(reply, 400, "VALIDATION_FAILED", NO_FAMILY_MESSAGE);
      }
      if (outcome.outcome === "folder-not-found") {
        return sendNotFound(reply);
      }
      return reply.send(noteTagCountListSchema.parse({ tags: outcome.value }));
    }),
  );
};
