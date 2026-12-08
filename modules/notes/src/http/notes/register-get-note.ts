// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteParamsSchema, noteSchema } from "@offgrid/contracts";
import { sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { getNote } from "../../application/notes/get-note.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toNote } from "./to-note.js";

export const registerGetNote = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.get(
    "/notes/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await getNote(context.db, toActor(context, request, userId), params.data.id);
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      return reply.send(noteSchema.parse(toNote(outcome.value)));
    }),
  );
};
