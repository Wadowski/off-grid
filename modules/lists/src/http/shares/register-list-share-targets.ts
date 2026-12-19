// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { listShareTargetListQuerySchema, listShareTargetListSchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listListShareTargets } from "../../application/shares/list-share-targets.js";
import { INVALID_CURSOR_MESSAGE } from "../../constants.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";

export const registerListShareTargets = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.get(
    "/lists/share-targets",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = listShareTargetListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const outcome = await listListShareTargets(
        context.db,
        toActor(context, request, userId),
        query.data,
      );
      if (outcome.outcome === "invalid-cursor") {
        return sendError(reply, 400, "VALIDATION_FAILED", INVALID_CURSOR_MESSAGE);
      }
      return reply.send(listShareTargetListSchema.parse(outcome.value));
    }),
  );
};
