// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listParamsSchema, listSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { trashList } from "../../application/trash-list.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toList } from "./to-list.js";

export const registerTrashList = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.delete(
    "/lists/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await trashList(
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
      return reply.send(listSchema.parse(toList(outcome.value)));
    }),
  );
};
