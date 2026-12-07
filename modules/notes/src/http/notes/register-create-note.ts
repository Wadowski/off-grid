// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createNoteRequestSchema, noteSchema } from "@offgrid/contracts";
import { sendError, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { NO_FAMILY_MESSAGE } from "../../constants.js";
import { createNote } from "../../application/notes/create-note.js";
import { ownerForScope } from "../../domain/notes/owner-for-scope.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toNote } from "./to-note.js";

export const registerCreateNote = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.post(
    "/notes",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const body = createNoteRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const actor = toActor(context, request, userId);
      const owner = ownerForScope(body.data.scope, actor);
      if (owner === null) {
        return sendError(reply, 400, "VALIDATION_FAILED", NO_FAMILY_MESSAGE);
      }
      const outcome = await createNote(context.db, actor, owner, body.data);
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      return reply.code(201).send(noteSchema.parse(toNote(outcome.value)));
    }),
  );
};
