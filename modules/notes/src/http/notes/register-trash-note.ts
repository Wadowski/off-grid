// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { trashNote } from "../../application/notes/trash-note.js";
import type { NotesRouteContext } from "../../types.js";
import { sendNoteOutcome } from "./send-note-outcome.js";
import { toActor } from "./to-actor.js";

export const registerTrashNote = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.post(
    "/notes/:id/trash",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await trashNote(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      return sendNoteOutcome(reply, outcome);
    }),
  );
};
