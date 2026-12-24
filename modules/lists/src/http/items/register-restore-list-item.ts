// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listItemParamsSchema, listItemSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { restoreListItem } from "../../application/restore-list-item.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { toListItem } from "./to-list-item.js";

export const registerRestoreListItem = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.post(
    "/lists/items/:itemId/restore",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listItemParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await restoreListItem(
        context.db,
        toActor(context, request, userId),
        params.data.itemId,
      );
      if (outcome.outcome === "forbidden") {
        return sendAccessDenied(reply);
      }
      if (outcome.outcome !== "found") {
        return sendNotFound(reply);
      }
      return reply.send(listItemSchema.parse(toListItem(outcome.value)));
    }),
  );
};
