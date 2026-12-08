// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareParamsSchema, updateNoteShareRequestSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { updateNoteShare } from "../../application/shares/update-note-share.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { sendNoteShareChangeOutcome } from "./send-note-share-change-outcome.js";

export const registerUpdateNoteShare = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.patch(
    "/notes/:id/shares/:sharedWithUserId",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteShareParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = updateNoteShareRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await updateNoteShare(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        params.data.sharedWithUserId,
        body.data.accessType,
      );
      return sendNoteShareChangeOutcome(reply, outcome);
    }),
  );
};
