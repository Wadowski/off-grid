// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { removeNoteShare } from "../../application/shares/remove-note-share.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { sendRemoveNoteShareOutcome } from "./send-remove-note-share-outcome.js";

export const registerRemoveNoteShare = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.delete(
    "/notes/:id/shares/:sharedWithUserId",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteShareParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await removeNoteShare(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        params.data.sharedWithUserId,
      );
      return sendRemoveNoteShareOutcome(reply, outcome);
    }),
  );
};
