// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { setNoteFlag } from "../../application/notes/set-note-flag.js";
import type { NotesRouteContext } from "../../types.js";
import { sendNoteOutcome } from "./send-note-outcome.js";
import { toActor } from "./to-actor.js";

export const registerUnarchiveNote = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.delete(
    "/notes/:id/archive",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await setNoteFlag(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        "archived",
        false,
      );
      return sendNoteOutcome(reply, outcome);
    }),
  );
};
