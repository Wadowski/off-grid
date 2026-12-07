// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteParamsSchema, noteSchema, updateNoteRequestSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { updateNote } from "../../application/notes/update-note.js";
import { VersionConflictError } from "../../application/errors/version-conflict-error.js";
import type { NotesRouteContext } from "../../types.js";
import { sendNotesConflict } from "./send-notes-conflict.js";
import { toActor } from "./to-actor.js";
import { toNote } from "./to-note.js";

export const registerUpdateNote = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.patch(
    "/notes/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = updateNoteRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const outcome = await updateNote(
          context.db,
          toActor(context, request, userId),
          params.data.id,
          body.data,
        );
        if (outcome.outcome === "not-found") {
          return sendNotFound(reply);
        }
        if (outcome.outcome === "forbidden") {
          return sendAccessDenied(reply);
        }
        return reply.send(noteSchema.parse(toNote(outcome.value)));
      } catch (error) {
        if (error instanceof VersionConflictError) {
          return sendNotesConflict(reply, error.currentVersion);
        }
        throw error;
      }
    }),
  );
};
