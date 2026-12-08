// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { moveNoteRequestSchema, moveNoteResultSchema, noteParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { moveNote } from "../../application/notes/move-note.js";
import type { NotesRouteContext } from "../../types.js";
import { sendNoteFolderFailure } from "../folders/send-note-folder-failure.js";
import { toActor } from "./to-actor.js";
import { toNote } from "./to-note.js";

export const registerMoveNote = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.post(
    "/notes/:id/move",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = moveNoteRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await moveNote(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        body.data,
      );
      if (outcome.outcome !== "found") {
        return sendNoteFolderFailure(reply, outcome);
      }
      return reply.send(
        moveNoteResultSchema.parse({
          note: toNote(outcome.value.note),
          crossOwnerNotice: outcome.value.crossOwnerNotice,
        }),
      );
    }),
  );
};
