// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteMentionableListSchema, noteParamsSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listNoteMentionables } from "../../application/notes/list-note-mentionables.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toNoteMentionableList } from "./to-note-mentionable-list.js";

export const registerListNoteMentionables = (
  api: FastifyInstance,
  context: NotesRouteContext,
): void => {
  api.get(
    "/notes/:id/mentionables",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await listNoteMentionables(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      if (outcome.outcome === "forbidden") {
        return sendAccessDenied(reply);
      }
      return reply.send(noteMentionableListSchema.parse(toNoteMentionableList(outcome.value)));
    }),
  );
};
