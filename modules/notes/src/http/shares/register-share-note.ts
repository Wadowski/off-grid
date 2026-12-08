// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createNoteShareRequestSchema, noteParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { shareNote } from "../../application/shares/share-note.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { sendShareNoteOutcome } from "./send-share-note-outcome.js";

export const registerShareNote = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.post(
    "/notes/:id/shares",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = createNoteShareRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await shareNote(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        body.data,
      );
      return sendShareNoteOutcome(reply, outcome);
    }),
  );
};
