// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareTargetListQuerySchema, noteShareTargetListSchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listShareTargets } from "../../application/shares/list-share-targets.js";
import { INVALID_CURSOR_MESSAGE } from "../../constants.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";

export const registerListShareTargets = (
  api: FastifyInstance,
  context: NotesRouteContext,
): void => {
  api.get(
    "/notes/share-targets",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = noteShareTargetListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const outcome = await listShareTargets(
        context.db,
        toActor(context, request, userId),
        query.data,
      );
      if (outcome.outcome === "invalid-cursor") {
        return sendError(reply, 400, "VALIDATION_FAILED", INVALID_CURSOR_MESSAGE);
      }
      return reply.send(noteShareTargetListSchema.parse(outcome.value));
    }),
  );
};
