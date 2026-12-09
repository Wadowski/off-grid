// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteParamsSchema, noteShareListSchema } from "@offgrid/contracts";
import { sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listNoteShares } from "../../application/shares/list-note-shares.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { toNoteShare } from "./to-note-share.js";

export const registerListNoteShares = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.get(
    "/notes/:id/shares",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await listNoteShares(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      return reply.send(noteShareListSchema.parse({ shares: outcome.value.map(toNoteShare) }));
    }),
  );
};
