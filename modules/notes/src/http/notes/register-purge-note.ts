// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { purgeNote } from "../../application/notes/purge-note.js";
import type { NotesRouteContext } from "../../types.js";
import { sendNotePurgeOutcome } from "./send-note-purge-outcome.js";
import { toActor } from "./to-actor.js";

export const registerPurgeNote = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.delete(
    "/notes/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await purgeNote(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      return sendNotePurgeOutcome(reply, outcome);
    }),
  );
};
