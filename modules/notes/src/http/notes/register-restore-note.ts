// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { restoreNote } from "../../application/notes/restore-note.js";
import type { NotesRouteContext } from "../../types.js";
import { sendNoteOutcome } from "./send-note-outcome.js";
import { toActor } from "./to-actor.js";

export const registerRestoreNote = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.post(
    "/notes/:id/restore",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await restoreNote(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      return sendNoteOutcome(reply, outcome);
    }),
  );
};
