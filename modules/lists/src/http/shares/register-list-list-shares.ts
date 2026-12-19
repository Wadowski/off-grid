// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { listParamsSchema, listShareListSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listListShares } from "../../application/shares/list-list-shares.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { toListShare } from "./to-list-share.js";

export const registerListListShares = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.get(
    "/lists/:id/shares",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await listListShares(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      if (outcome.outcome === "forbidden") {
        return sendAccessDenied(reply);
      }
      return reply.send(listShareListSchema.parse({ shares: outcome.value.map(toListShare) }));
    }),
  );
};
